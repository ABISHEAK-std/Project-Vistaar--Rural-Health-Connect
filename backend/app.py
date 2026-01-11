from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Recommendations database
RECOMMENDATIONS_DB = {
    'Malaria': [
        'Take artemisinin combination (ACT) medicine',
        'Drink lots of water',
        'Rest for 7 days',
        'If fever does not reduce in 48h, go to hospital'
    ],
    'Typhoid': [
        'Take antibiotics (ceftriaxone or ciprofloxacin)',
        'Stay hydrated',
        'Eat light foods (rice, dal)',
        'Take blood test to confirm diagnosis'
    ],
    'Hypertension': [
        'Take antihypertensive medicine daily',
        'Exercise 30 mins daily',
        'Reduce salt intake',
        'Check BP weekly'
    ],
    'Diabetes': [
        'Take glucose-lowering medicine',
        'Follow diabetes diet (low sugar)',
        'Walk 45 mins daily',
        'Check blood sugar weekly'
    ],
    'Pneumonia': [
        'Visit hospital immediately',
        'Take antibiotics',
        'Stay warm',
        'Check oxygen levels'
    ],
    'Common Cold': [
        'Rest well',
        'Stay hydrated',
        'Take vitamin C',
        'Check symptoms after 3 days'
    ]
}

# Diagnosis mapping (symptom pattern → disease)
DIAGNOSIS_MAPPING = {
    (1, 1, 1, 0): ('Malaria', 87.5),
    (1, 1, 0, 0): ('Common Cold', 82.0),
    (1, 0, 1, 1): ('Pneumonia', 91.0),
    (0, 0, 1, 0): ('Hypertension', 78.0),
    (0, 0, 1, 1): ('Diabetes', 85.0),
    (1, 1, 1, 1): ('Pneumonia', 93.0),
    (1, 0, 1, 0): ('Typhoid', 88.0),
}

@app.route('/api/diagnose', methods=['POST'])
def diagnose():
    """
    AI Diagnosis endpoint
    
    Input:
    {
        "fever": 1,
        "cough": 1,
        "fatigue": 1,
        "difficulty_breathing": 0,
        "age": 45,
        "bmi": 28,
        "phone": "+919876543210"
    }
    
    Output:
    {
        "id": 1234567890,
        "diagnosis": "Malaria",
        "confidence": 87.5,
        "risk_level": "HIGH",
        "recommendations": [...],
        "timestamp": "2026-01-06T10:54:00"
    }
    """
    try:
        symptoms = request.json
        
        # Extract symptom features (0 or 1)
        fever = int(symptoms.get('fever', 0))
        cough = int(symptoms.get('cough', 0))
        fatigue = int(symptoms.get('fatigue', 0))
        difficulty_breathing = int(symptoms.get('difficulty_breathing', 0))
        age = int(symptoms.get('age', 40))
        bmi = int(symptoms.get('bmi', 25))
        phone = symptoms.get('phone', '+919876543210')
        
        # Create symptom key for diagnosis mapping
        symptom_key = (fever, cough, fatigue, difficulty_breathing)
        
        # Get diagnosis from mapping
        if symptom_key in DIAGNOSIS_MAPPING:
            diagnosis, confidence = DIAGNOSIS_MAPPING[symptom_key]
            recommendations = RECOMMENDATIONS_DB.get(diagnosis, ['Consult doctor', 'Stay hydrated'])
        else:
            # Default diagnosis
            diagnosis = 'General Illness'
            confidence = 65.0
            recommendations = ['Consult doctor', 'Stay hydrated']
        
        # Risk stratification
        if confidence > 85:
            risk_level = 'HIGH'
        elif confidence > 70:
            risk_level = 'MEDIUM'
        else:
            risk_level = 'LOW'
        
        # Build response
        response = {
            'id': datetime.now().timestamp(),
            'diagnosis': diagnosis,
            'confidence': confidence,
            'risk_level': risk_level,
            'recommendations': recommendations,
            'timestamp': datetime.now().isoformat(),
            'input_age': age,
            'input_bmi': bmi,
            'phone': phone
        }
        
        print(f"✅ Diagnosis: {diagnosis} ({confidence}%) - Risk: {risk_level}")
        return jsonify(response), 200
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return jsonify({'error': str(e), 'message': 'Error processing diagnosis'}), 400

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'Backend running',
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/', methods=['GET'])
def home():
    """Home endpoint"""
    return jsonify({
        'message': 'Rural Health Connect Backend',
        'status': 'running',
        'endpoints': {
            'health': '/api/health',
            'diagnose': '/api/diagnose (POST)',
            'send-whatsapp': '/api/send-whatsapp (POST)',
            'record-blockchain': '/api/record-blockchain (POST)'
        }
    }), 200


# --- Action Endpoints ---


# In-memory analytics state
ANALYTICS = {
    'whatsapp_sent': 0,
    'escalation_count': 0,
    'blockchain_records': 0,
    'patients_today': 12 # Mock initial value
}

@app.route('/api/actions/log', methods=['POST'])
def log_action():
    """Log a generic action (call, view, etc.)"""
    data = request.json
    action_type = data.get('type')
    patient_id = data.get('patientId')
    user_id = data.get('userId', 'system')
    
    print(f"📝 Action Logged: {action_type} for Patient {patient_id} by {user_id}")
    return jsonify({'status': 'success', 'timestamp': datetime.now().isoformat()}), 200

@app.route('/api/actions/whatsapp', methods=['POST'])
def send_whatsapp():
    """Mock send WhatsApp message"""
    data = request.json
    patient_name = data.get('patientName')
    phone = data.get('phone')
    message = data.get('message')
    
    ANALYTICS['whatsapp_sent'] += 1
    print(f"📱 WhatsApp Sent to {patient_name} ({phone}): {message}")
    # In production, integrate Twilio here
    
    return jsonify({'status': 'sent', 'messageId': 'wa_mock_12345'}), 200

@app.route('/api/actions/escalate', methods=['POST'])
def escalate_case():
    """Escalate a case to hospital"""
    data = request.json
    patient_id = data.get('patientId')
    hospital = data.get('hospital')
    reason = data.get('reason')
    urgency = data.get('urgency')
    
    ANALYTICS['escalation_count'] += 1
    print(f"🚨 Case Escalated: Patient {patient_id} -> {hospital} ({urgency}) because {reason}")
    # Database update would go here
    
    return jsonify({'status': 'escalated', 'escalationId': 'esc_mock_999'}), 200

@app.route('/api/record-blockchain', methods=['POST'])
def record_blockchain():
    """Mock blockchain recording"""
    data = request.json
    patient_id = data.get('patientId')
    
    ANALYTICS['blockchain_records'] += 1
    print(f"🔗 Blockchain Record Created for Patient {patient_id}")
    
    return jsonify({'status': 'recorded', 'txHash': '0x123...mock...abc'}), 200

@app.route('/api/analytics/summary', methods=['GET'])
def get_analytics():
    """Get analytics summary for dashboard"""
    # Calculate high risk count dynamically if possible, or use a mock
    # For now, we'll just return the counters
    return jsonify({
        'patientsToday': ANALYTICS['patients_today'],
        'highRiskCount': 3, # This should ideally come from analyzing the patients DB/list
        'whatsappSent': ANALYTICS['whatsapp_sent'],
        'blockchainRecords': ANALYTICS['blockchain_records']
    }), 200

if __name__ == '__main__':
    print("🚀 Starting Rural Health Connect Backend...")
    print("Binding to 0.0.0.0:5000")
    print("Accessible on your local machine at: http://127.0.0.1:5000")
    app.run(debug=True, port=5000, host='0.0.0.0', threaded=True)
