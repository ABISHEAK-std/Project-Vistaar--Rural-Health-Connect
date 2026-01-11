from flask import Flask, request, jsonify, g
from flask_cors import CORS
from web3 import Web3
from datetime import datetime
import os
import sqlite3
import json
import time
import jwt
import random
import string
from functools import wraps
from eth_account.messages import encode_defunct
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
# Allow CORS for all domains on all routes, supports credentials
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

# --- CONFIGURATION ---
DB_FILE = 'patients.db'
JWT_SECRET = os.getenv('JWT_SECRET', 'super-secret-key-change-this')
CONTRACT_ADDRESS = os.getenv('CONTRACT_ADDRESS')
RPC_URL = os.getenv('RPC_URL')

# Constants
RISK_LEVEL_HIGH = 'HIGH'
RISK_LEVEL_MEDIUM = 'MEDIUM'
RISK_LEVEL_LOW = 'LOW'

# --- DATABASE ---
def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    
    # 0. Users Table (New)
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            wallet_address TEXT UNIQUE NOT NULL,
            display_name TEXT,
            nonce TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # 1. Patients Table (Added user_id)
    c.execute('''
        CREATE TABLE IF NOT EXISTS patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            phone TEXT,
            village TEXT,
            age INTEGER,
            bmi REAL,
            last_contact_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    ''')

    # 2. DiagnosisEpisodes Table (Added user_id)
    c.execute('''
        CREATE TABLE IF NOT EXISTS diagnosis_episodes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            patient_id INTEGER,
            disease TEXT,
            confidence INTEGER,
            risk_level TEXT,
            symptoms TEXT,
            recommendations TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            sent_whatsapp INTEGER DEFAULT 0,
            blockchain_tx_hash TEXT,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(patient_id) REFERENCES patients(id)
        )
    ''')

    # 3. Alerts Table (Added user_id)
    c.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            patient_id INTEGER,
            diagnosis_episode_id INTEGER,
            status TEXT DEFAULT 'ACTIVE',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(patient_id) REFERENCES patients(id),
            FOREIGN KEY(diagnosis_episode_id) REFERENCES diagnosis_episodes(id)
        )
    ''')

    # 4. KnowledgeArticles Table (Added user_id, nullable for global)
    c.execute('''
        CREATE TABLE IF NOT EXISTS knowledge_articles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER, -- Null for global articles
            category TEXT,
            title TEXT,
            content TEXT,
            symptoms TEXT,
            treatment TEXT,
            severity TEXT
        )
    ''')
    
    conn.commit()
    conn.close()

# Initialize DB on start
init_db()

# --- AUTH MIDDLEWARE ---
def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Missing authorization header'}), 401
        
        try:
            token = auth_header.split(" ")[1]
            payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            g.user_id = payload['user_id']
            g.wallet_address = payload['wallet_address']
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401
        except Exception:
            return jsonify({'error': 'Auth failed'}), 401
            
        return f(*args, **kwargs)
    return decorated_function

# --- AUTH ENDPOINTS ---

@app.route('/auth/nonce', methods=['POST'])
def get_nonce():
    data = request.json
    wallet_address = data.get('wallet_address', '').lower()
    
    if not wallet_address:
        return jsonify({'error': 'Wallet address required'}), 400
        
    nonce = ''.join(random.choices(string.ascii_letters + string.digits, k=16))
    
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE wallet_address = ?', (wallet_address,)).fetchone()
    
    if user:
        conn.execute('UPDATE users SET nonce = ? WHERE id = ?', (nonce, user['id']))
    else:
        conn.execute('INSERT INTO users (wallet_address, nonce) VALUES (?, ?)', (wallet_address, nonce))
        
    conn.commit()
    conn.close()
    
    return jsonify({'nonce': nonce})

@app.route('/auth/verify', methods=['POST'])
def verify_signature():
    data = request.json
    wallet_address = data.get('wallet_address', '').lower()
    signature = data.get('signature')
    
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE wallet_address = ?', (wallet_address,)).fetchone()
    
    if not user:
        conn.close()
        return jsonify({'error': 'User not found'}), 404
        
    nonce = user['nonce']
    
    # Verify signature
    try:
        w3 = Web3()
        message = encode_defunct(text=f"Sign this nonce to login: {nonce}")
        recovered_address = w3.eth.account.recover_message(message, signature=signature).lower()
        
        if recovered_address != wallet_address:
            return jsonify({'error': 'Invalid signature'}), 401
            
    except Exception as e:
        print(f"Auth Error: {e}")
        return jsonify({'error': 'Verification failed'}), 400

    # Generate Token
    token = jwt.encode({
        'user_id': user['id'],
        'wallet_address': wallet_address,
        'exp': time.time() + (24 * 3600) # 24 hours
    }, JWT_SECRET, algorithm="HS256")
    
    conn.close()
    
    return jsonify({
        'token': token,
        'user': {
            'id': user['id'],
            'wallet_address': wallet_address,
            'display_name': user['display_name']
        }
    })

@app.route('/auth/me', methods=['GET'])
@login_required
def get_me():
    conn = get_db_connection()
    user = conn.execute('SELECT id, wallet_address, display_name FROM users WHERE id = ?', (g.user_id,)).fetchone()
    conn.close()
    return jsonify(dict(user))

# --- APP ENDPOINTS (Protected) ---

@app.route('/api/patients', methods=['GET'])
@login_required
def list_patients():
    conn = get_db_connection()
    limit = request.args.get('limit', 50)
    
    query = '''
        SELECT p.*, 
        (SELECT disease FROM diagnosis_episodes WHERE patient_id = p.id ORDER BY created_at DESC LIMIT 1) as latest_diagnosis,
        (SELECT risk_level FROM diagnosis_episodes WHERE patient_id = p.id ORDER BY created_at DESC LIMIT 1) as latest_risk
        FROM patients p 
        WHERE p.user_id = ? 
        ORDER BY p.last_contact_at DESC 
        LIMIT ?
    '''
    patients = conn.execute(query, (g.user_id, limit)).fetchall()
    conn.close()
    
    return jsonify([dict(p) for p in patients])

@app.route('/api/patients/<int:id>', methods=['GET'])
@login_required
def get_patient(id):
    conn = get_db_connection()
    patient = conn.execute('SELECT * FROM patients WHERE id = ? AND user_id = ?', (id, g.user_id)).fetchone()
    
    if not patient:
        conn.close()
        return jsonify({'error': 'Patient not found'}), 404
        
    episodes = conn.execute('SELECT * FROM diagnosis_episodes WHERE patient_id = ? ORDER BY created_at DESC', (id,)).fetchall()
    conn.close()
    
    return jsonify({
        'patient': dict(patient),
        'episodes': [dict(e) for e in episodes]
    })

@app.route('/api/diagnose', methods=['POST'])
@login_required
def diagnose():
    data = request.json
    if not data or not data.get('name'):
        return jsonify({'error': 'Patient name is required'}), 400

    symptoms = data.get('symptoms', [])
    
    # Mock AI
    s_list = [str(s).lower() for s in symptoms]
    disease = "General Viral Infection"
    confidence = 60
    
    if 'fever' in s_list and 'shivering' in s_list:
        disease = "Malaria"
        confidence = 92
    elif 'cough' in s_list and 'difficulty breathing' in s_list:
        disease = "Pneumonia"
        confidence = 88
    elif 'headache' in s_list and 'fever' in s_list:
        disease = "Typhoid"
        confidence = 85
        
    # Risk Logic
    risk_level = RISK_LEVEL_LOW
    if confidence > 85 or 'difficulty breathing' in s_list:
        risk_level = RISK_LEVEL_HIGH
    elif confidence > 65:
        risk_level = RISK_LEVEL_MEDIUM

    conn = get_db_connection()
    c = conn.cursor()
    
    # Find/Create Patient scoped to User
    patient = c.execute('SELECT * FROM patients WHERE phone = ? AND user_id = ?', (data.get('phone'), g.user_id)).fetchone()
    
    if patient:
        patient_id = patient['id']
        c.execute('UPDATE patients SET last_contact_at = CURRENT_TIMESTAMP, bmi = ?, age = ? WHERE id = ?', 
                  (data.get('bmi'), data.get('age'), patient_id))
    else:
        c.execute('INSERT INTO patients (user_id, name, phone, village, age, bmi) VALUES (?, ?, ?, ?, ?, ?)',
                  (g.user_id, data.get('name'), data.get('phone'), data.get('village'), data.get('age'), data.get('bmi')))
        patient_id = c.lastrowid

    # Create Episode
    c.execute('''
        INSERT INTO diagnosis_episodes (user_id, patient_id, disease, confidence, risk_level, symptoms, recommendations)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (g.user_id, patient_id, disease, confidence, risk_level, json.dumps(symptoms), json.dumps(['Consult Doctor'])))
    episode_id = c.lastrowid
    
    # Create Alert
    if risk_level == RISK_LEVEL_HIGH:
        c.execute('INSERT INTO alerts (user_id, patient_id, diagnosis_episode_id) VALUES (?, ?, ?)',
                  (g.user_id, patient_id, episode_id))
        
    conn.commit()
    
    new_patient = c.execute('SELECT * FROM patients WHERE id = ?', (patient_id,)).fetchone()
    new_episode = c.execute('SELECT * FROM diagnosis_episodes WHERE id = ?', (episode_id,)).fetchone()
    conn.close()
    
    return jsonify({
        'patient': dict(new_patient),
        'diagnosis_episode': dict(new_episode),
        'risk_level': risk_level
    })

@app.route('/api/alerts', methods=['GET'])
@login_required
def get_alerts():
    conn = get_db_connection()
    alerts = conn.execute('''
        SELECT a.id, a.status, a.created_at, 
               p.name as patient_name, p.phone, p.id as patient_id, 
               e.disease, e.confidence, e.risk_level,
               datetime('now') as current_time
        FROM alerts a
        JOIN patients p ON a.patient_id = p.id
        JOIN diagnosis_episodes e ON a.diagnosis_episode_id = e.id
        WHERE a.user_id = ? AND a.status = 'ACTIVE'
        ORDER BY a.created_at DESC
    ''', (g.user_id,)).fetchall()
    
    result = []
    for alert in alerts:
        alert_dict = dict(alert)
        # Calculate time ago
        created = datetime.strptime(alert['created_at'], '%Y-%m-%d %H:%M:%S')
        now = datetime.now()
        diff = now - created
        
        if diff.seconds < 60:
            alert_dict['timeAgo'] = 'Just now'
        elif diff.seconds < 3600:
            alert_dict['timeAgo'] = f"{diff.seconds // 60} min ago"
        elif diff.seconds < 86400:
            alert_dict['timeAgo'] = f"{diff.seconds // 3600} hours ago"
        else:
            alert_dict['timeAgo'] = f"{diff.days} days ago"
        
        # Ensure risk_level is properly formatted
        alert_dict['risk_level'] = alert_dict['risk_level'].upper() if alert_dict['risk_level'] else 'LOW'
        alert_dict['name'] = alert_dict['patient_name']
        alert_dict['condition'] = alert_dict['disease']
        
        result.append(alert_dict)
    
    conn.close()
    return jsonify(result)

@app.route('/api/knowledge', methods=['GET'])
@login_required
def get_knowledge():
    conn = get_db_connection()
    # Fetch global (user_id is NULL) OR owned by user
    arts = conn.execute("SELECT * FROM knowledge_articles WHERE user_id IS NULL OR user_id = ?", (g.user_id,)).fetchall()
    conn.close()
    return jsonify([dict(a) for a in arts])

@app.route('/api/analytics/summary', methods=['GET'])
@login_required
def analytics_summary():
    conn = get_db_connection()
    total = conn.execute("SELECT COUNT(*) FROM patients WHERE user_id = ?", (g.user_id,)).fetchone()[0]
    high = conn.execute("SELECT COUNT(*) FROM diagnosis_episodes WHERE user_id = ? AND risk_level = 'HIGH'", (g.user_id,)).fetchone()[0]
    wa = conn.execute("SELECT COUNT(*) FROM diagnosis_episodes WHERE user_id = ? AND sent_whatsapp = 1", (g.user_id,)).fetchone()[0]
    chain = conn.execute("SELECT COUNT(*) FROM diagnosis_episodes WHERE user_id = ? AND blockchain_tx_hash IS NOT NULL", (g.user_id,)).fetchone()[0]
    conn.close()
    return jsonify({
        'patientsToday': total, 
        'highRiskCount': high,
        'whatsappSent': wa,
        'blockchainRecords': chain
    })

# --- ACTION ENDPOINTS ---

@app.route('/api/actions/log', methods=['POST'])
@login_required
def log_action():
    """Log a generic action with full details"""
    data = request.json
    action_type = data.get('type')
    patient_id = data.get('patientId')
    patient_name = data.get('patientName', 'Unknown')
    timestamp = data.get('timestamp', datetime.now().isoformat())
    
    conn = get_db_connection()
    
    if patient_id:
        # Update patient last contact time
        conn.execute('UPDATE patients SET last_contact_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?', 
                    (patient_id, g.user_id))
        
        # Create action log entry (if you have an actions table, otherwise just print)
        print(f"📝 Action Logged: {action_type} for Patient {patient_name} (ID: {patient_id}) by User {g.user_id} at {timestamp}")
        
    conn.commit()
    conn.close()
    
    return jsonify({
        'status': 'success', 
        'timestamp': timestamp,
        'action': action_type,
        'patient': patient_name
    }), 200

@app.route('/api/actions/whatsapp', methods=['POST'])
@login_required
def send_whatsapp():
    """Send WhatsApp message and update DB with enhanced tracking"""
    data = request.json
    patient_id = data.get('patientId')
    patient_name = data.get('patientName')
    phone = data.get('phone')
    message = data.get('message')
    risk_level = data.get('riskLevel', 'HIGH')
    diagnosis = data.get('diagnosis', 'Unknown')
    
    if not phone or not message:
        return jsonify({'error': 'Phone and message are required'}), 400
    
    conn = get_db_connection()
    
    try:
        # Find patient by ID or phone
        if patient_id:
            patient = conn.execute('SELECT * FROM patients WHERE id = ? AND user_id = ?', 
                                  (patient_id, g.user_id)).fetchone()
        else:
            patient = conn.execute('SELECT * FROM patients WHERE phone = ? AND user_id = ?', 
                                  (phone, g.user_id)).fetchone()
        
        if patient:
            # Update latest episode to mark WhatsApp sent
            conn.execute('''
                UPDATE diagnosis_episodes 
                SET sent_whatsapp = 1 
                WHERE patient_id = ? AND user_id = ? 
                ORDER BY created_at DESC 
                LIMIT 1
            ''', (patient['id'], g.user_id))
            
            # Update patient last contact
            conn.execute('UPDATE patients SET last_contact_at = CURRENT_TIMESTAMP WHERE id = ?', 
                        (patient['id'],))
            
            conn.commit()
            
            # In production, integrate with actual WhatsApp Business API
            # For now, simulate send
            print(f"📱 WhatsApp Sent to {patient_name} ({phone})")
            print(f"   Risk: {risk_level} | Diagnosis: {diagnosis}")
            print(f"   Message: {message[:100]}...")
            
            return jsonify({
                'status': 'sent',
                'messageId': f'wa_mock_{int(time.time())}',
                'timestamp': datetime.now().isoformat(),
                'recipient': patient_name,
                'phone': phone
            }), 200
        else:
            return jsonify({'error': 'Patient not found'}), 404
            
    except Exception as e:
        print(f"WhatsApp Error: {e}")
        return jsonify({'error': 'Failed to send WhatsApp'}), 500
    finally:
        conn.close()

@app.route('/api/actions/escalate', methods=['POST'])
@login_required
def escalate_case():
    """Escalate a case to hospital with full tracking and notifications"""
    data = request.json
    patient_id = data.get('patientId')
    patient_name = data.get('patientName')
    phone = data.get('phone')
    diagnosis = data.get('diagnosis')
    risk_level = data.get('riskLevel', 'HIGH')
    hospital = data.get('hospital')
    reason = data.get('reason')
    urgency = data.get('urgency', 'High')
    escalated_by = data.get('escalatedBy', 'system')
    escalated_at = data.get('escalatedAt', datetime.now().isoformat())
    
    if not patient_id or not hospital:
        return jsonify({'error': 'Patient ID and hospital are required'}), 400
    
    conn = get_db_connection()
    c = conn.cursor()
    
    try:
        # Verify patient exists and belongs to user
        patient = c.execute('SELECT * FROM patients WHERE id = ? AND user_id = ?', 
                           (patient_id, g.user_id)).fetchone()
        
        if not patient:
            return jsonify({'error': 'Patient not found'}), 404
        
        # Update alert status to 'ESCALATED'
        c.execute('''
            UPDATE alerts 
            SET status = 'ESCALATED' 
            WHERE patient_id = ? AND user_id = ? AND status = 'ACTIVE'
        ''', (patient_id, g.user_id))
        
        # Create escalation record (you might want to create an escalations table)
        # For now, we'll add a column to diagnosis_episodes or just log it
        
        # Update patient record with escalation info
        c.execute('''
            UPDATE patients 
            SET last_contact_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        ''', (patient_id,))
        
        conn.commit()
        
        # Simulate hospital notification
        print(f"🚨 ESCALATION CREATED")
        print(f"   Patient: {patient_name} (ID: {patient_id})")
        print(f"   Diagnosis: {diagnosis}")
        print(f"   Risk: {risk_level}")
        print(f"   Hospital: {hospital}")
        print(f"   Urgency: {urgency}")
        print(f"   Reason: {reason}")
        print(f"   Escalated By: {escalated_by}")
        print(f"   Time: {escalated_at}")
        
        # In production, send actual notifications:
        # - SMS to hospital emergency line
        # - WhatsApp to on-call doctor
        # - Email to hospital admin
        # - Update hospital dashboard
        
        hospital_notification = f"""
🚨 PATIENT ESCALATION - {urgency.upper()} URGENCY

Patient: {patient_name}
Phone: {phone}
Diagnosis: {diagnosis}
Risk Level: {risk_level}

Reason for Escalation:
{reason}

Escalated to: {hospital}
Escalated by: {escalated_by}
Time: {escalated_at}

Please prepare for patient arrival.
        """
        
        print(f"\n📤 Hospital Notification Sent:\n{hospital_notification}")
        
        return jsonify({
            'status': 'escalated',
            'escalation_id': f'ESC_{int(time.time())}',
            'hospital': hospital,
            'urgency': urgency,
            'timestamp': escalated_at,
            'notification_sent': True
        }), 200
        
    except Exception as e:
        print(f"Escalation Error: {e}")
        conn.rollback()
        return jsonify({'error': 'Escalation failed'}), 500
    finally:
        conn.close()

# --- BLOCKCHAIN ---
@app.route('/api/blockchain/prepare-record', methods=['POST'])
@login_required
def prepare_blockchain_record():
    data = request.json
    episode_id = data.get('diagnosis_episode_id')
    conn = get_db_connection()
    ep = conn.execute('SELECT * FROM diagnosis_episodes WHERE id = ? AND user_id = ?', (episode_id, g.user_id)).fetchone()
    conn.close()
    
    if not ep: return jsonify({'error': 'Episode not found'}), 404
    
    ts = int(time.mktime(datetime.strptime(ep['created_at'], "%Y-%m-%d %H:%M:%S").timetuple())) if isinstance(ep['created_at'], str) else int(time.time())
    
    return jsonify({
        'args': [int(ep['patient_id']), ep['disease'], int(ep['confidence']), ts],
        'contract_address': CONTRACT_ADDRESS
    })

@app.route('/api/blockchain/confirm-record', methods=['POST'])
@login_required
def confirm_blockchain_record():
    data = request.json
    conn = get_db_connection()
    conn.execute('UPDATE diagnosis_episodes SET blockchain_tx_hash = ? WHERE id = ? AND user_id = ?', 
                 (data.get('tx_hash'), data.get('diagnosis_episode_id'), g.user_id))
    conn.commit()
    conn.close()
    return jsonify({'success': True})

if __name__ == '__main__':
    print("🚀 Rural Health Connect Backend running on :5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
