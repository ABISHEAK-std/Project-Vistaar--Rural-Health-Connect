import { useState, useEffect } from 'react';
import { Bell, Phone, MessageCircle, Ambulance, AlertTriangle, Clock, Loader2, CheckCircle, X, Send, User, Activity } from 'lucide-react';
import { useAlerts } from '../hooks/useAlerts';
import client from '../api/client';

export default function Alerts() {
  const { fetchHighRiskAlerts, alerts, loading: alertsLoading } = useAlerts();
  const [filterRisk, setFilterRisk] = useState<string>('all');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [localEscalatedIds, setLocalEscalatedIds] = useState<number[]>([]);
  
  // Call Modal State
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [callingPatient, setCallingPatient] = useState<any>(null);
  
  // WhatsApp Modal State
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [whatsappPatient, setWhatsappPatient] = useState<any>(null);
  const [whatsappMessage, setWhatsappMessage] = useState('');
  const [whatsappSending, setWhatsappSending] = useState(false);
  
  // Escalation Modal State
  const [escalationModalOpen, setEscalationModalOpen] = useState(false);
  const [escalationPatient, setEscalationPatient] = useState<any>(null);
  const [escalationData, setEscalationData] = useState({ hospital: '', reason: '', urgency: 'Critical' });
  
  // Toast State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  useEffect(() => {
    fetchHighRiskAlerts();
  }, [fetchHighRiskAlerts]);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Generate WhatsApp message template
  const generateWhatsAppMessage = (patient: any) => {
    const riskEmoji = patient.riskLevel === 'High' ? '🔴' : patient.riskLevel === 'Medium' ? '🟠' : '🟡';
    
    return `${riskEmoji} *URGENT HEALTH ALERT*

Dear ${patient.name},

*Current Situation:*
━━━━━━━━━━━━━━━━━━━━
📋 Diagnosis: ${patient.condition}
⚠️ Risk Level: ${patient.riskLevel.toUpperCase()}
📅 Date: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}

*Immediate Precautions:*
━━━━━━━━━━━━━━━━━━━━
✅ Monitor your symptoms every 4 hours
✅ Stay hydrated - drink 8-10 glasses of water daily
✅ Take complete bed rest
✅ Avoid strenuous physical activity
✅ Isolate if you have fever or cough

*Basic Medication Guidelines:*
━━━━━━━━━━━━━━━━━━━━
💊 Paracetamol 500mg - For fever (max 3 times/day)
💊 ORS Solution - If experiencing dehydration
💊 Continue any prescribed medications on time

*Seek Emergency Care If:*
━━━━━━━━━━━━━━━━━━━━
🚨 Difficulty breathing or chest pain
🚨 Persistent high fever (>102°F / 39°C)
🚨 Severe weakness or confusion
🚨 Symptoms worsening rapidly

*Emergency Contacts:*
━━━━━━━━━━━━━━━━━━━━
📞 Ambulance: 108
📞 Health Helpline: 102
📞 Your Health Worker: Available 24/7

_We will follow up within 24 hours._

Stay Safe! 🙏
*Rural Health Connect Team*`;
  };

  // Handle Call Button
  const handleCall = (patient: any) => {
    setCallingPatient(patient);
    setCallModalOpen(true);
    
    // Log the call action
    client.post('/api/actions/log', {
      type: 'CALL_INITIATED',
      patientId: patient.id,
      patientName: patient.name,
      timestamp: new Date().toISOString()
    }).catch(console.error);

    // Auto-close after 3 seconds and initiate call
    setTimeout(() => {
      setCallModalOpen(false);
      window.location.href = `tel:${patient.phone || '108'}`;
    }, 2500);
  };

  // Handle WhatsApp Button
  const handleWhatsApp = (patient: any) => {
    setWhatsappPatient(patient);
    setWhatsappMessage(generateWhatsAppMessage(patient));
    setWhatsappModalOpen(true);
  };

  // Send WhatsApp Message
  const sendWhatsAppMessage = async () => {
    if (!whatsappPatient) return;
    setWhatsappSending(true);
    
    try {
      await client.post('/api/actions/whatsapp', {
        patientId: whatsappPatient.id,
        patientName: whatsappPatient.name,
        phone: whatsappPatient.phone,
        message: whatsappMessage,
        riskLevel: whatsappPatient.riskLevel,
        diagnosis: whatsappPatient.condition
      });
      
      setWhatsappModalOpen(false);
      showToast(`Message sent to ${whatsappPatient.name}`, 'success');
      fetchHighRiskAlerts();
    } catch (error) {
      showToast('Failed to send message', 'error');
    } finally {
      setWhatsappSending(false);
    }
  };

  // Handle Escalate Button
  const handleEscalate = (patient: any) => {
    setEscalationPatient(patient);
    setEscalationData({
      hospital: '',
      reason: `Critical condition: ${patient.condition}. Requires immediate medical attention.`,
      urgency: 'Critical'
    });
    setEscalationModalOpen(true);
  };

  // Submit Escalation
  const submitEscalation = async () => {
    if (!escalationPatient || !escalationData.hospital) {
      showToast('Please select a hospital', 'error');
      return;
    }
    setActionLoading('escalate');
    
    try {
      await client.post('/api/actions/escalate', {
        patientId: escalationPatient.id,
        patientName: escalationPatient.name,
        hospital: escalationData.hospital,
        reason: escalationData.reason,
        urgency: escalationData.urgency
      });
      
      setLocalEscalatedIds(prev => [...prev, escalationPatient.id]);
      setEscalationModalOpen(false);
      showToast(`${escalationPatient.name} escalated to ${escalationData.hospital}`, 'success');
      fetchHighRiskAlerts();
    } catch (error) {
      showToast('Escalation failed', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  // Filter alerts
  const filteredAlerts = alerts.filter((alert: any) => {
    if (filterRisk === 'all') return true;
    return (alert.risk_level || '').toUpperCase() === filterRisk.toUpperCase();
  });

  const getRiskInfo = (alert: any) => {
    const level = (alert.risk_level || 'LOW').toUpperCase();
    if (level === 'HIGH') return { label: 'High Risk', color: 'bg-red-500', bgLight: 'bg-red-50', text: 'text-red-700', border: 'border-red-500' };
    if (level === 'MEDIUM') return { label: 'Medium Risk', color: 'bg-orange-500', bgLight: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-500' };
    return { label: 'Low Risk', color: 'bg-yellow-500', bgLight: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-500' };
  };

  const stats = {
    total: alerts.length,
    high: alerts.filter((a: any) => (a.risk_level || '').toUpperCase() === 'HIGH').length,
    medium: alerts.filter((a: any) => (a.risk_level || '').toUpperCase() === 'MEDIUM').length,
    escalated: localEscalatedIds.length
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Toast Notification */}
      {toast && (
        <div 
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            padding: '16px 24px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
            backgroundColor: toast.type === 'success' ? '#10b981' : toast.type === 'error' ? '#ef4444' : '#3b82f6',
            color: 'white',
            fontWeight: 600,
            fontSize: '14px',
            animation: 'slideIn 0.3s ease'
          }}
        >
          {toast.type === 'success' && <CheckCircle size={20} />}
          {toast.type === 'error' && <X size={20} />}
          {toast.type === 'info' && <Bell size={20} />}
          {toast.message}
        </div>
      )}

      {/* Calling Modal */}
      {callModalOpen && callingPatient && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '24px',
              padding: '48px',
              textAlign: 'center',
              maxWidth: '400px',
              width: '90%',
              boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
            }}
          >
            <div 
              style={{
                width: '100px',
                height: '100px',
                backgroundColor: '#22c55e',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
                animation: 'pulse 1.5s infinite'
              }}
            >
              <Phone size={48} color="white" />
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1f2937', marginBottom: '8px' }}>
              Calling...
            </h2>
            <p style={{ fontSize: '28px', fontWeight: 800, color: '#22c55e', marginBottom: '16px' }}>
              {callingPatient.name}
            </p>
            <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '8px' }}>
              {callingPatient.phone}
            </p>
            <p style={{ fontSize: '14px', color: '#9ca3af' }}>
              Connecting to patient...
            </p>
            <div style={{ marginTop: '24px' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                gap: '8px'
              }}>
                <span style={{ width: '12px', height: '12px', backgroundColor: '#22c55e', borderRadius: '50%', animation: 'bounce 1s infinite 0s' }}></span>
                <span style={{ width: '12px', height: '12px', backgroundColor: '#22c55e', borderRadius: '50%', animation: 'bounce 1s infinite 0.2s' }}></span>
                <span style={{ width: '12px', height: '12px', backgroundColor: '#22c55e', borderRadius: '50%', animation: 'bounce 1s infinite 0.4s' }}></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp Modal */}
      {whatsappModalOpen && whatsappPatient && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '600px',
              maxHeight: '90vh',
              overflow: 'hidden',
              boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#25D366'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <MessageCircle size={24} color="white" />
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', margin: 0 }}>
                    Send WhatsApp Message
                  </h3>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', margin: 0 }}>
                    To: {whatsappPatient.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setWhatsappModalOpen(false)}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={20} color="white" />
              </button>
            </div>

            {/* Patient Info Card */}
            <div style={{ padding: '16px 24px', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <User size={16} color="#6b7280" />
                  <span style={{ fontSize: '14px', color: '#374151', fontWeight: 500 }}>{whatsappPatient.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={16} color="#6b7280" />
                  <span style={{ fontSize: '14px', color: '#374151' }}>{whatsappPatient.phone}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Activity size={16} color="#6b7280" />
                  <span style={{ fontSize: '14px', color: '#374151' }}>{whatsappPatient.condition}</span>
                </div>
                <div style={{
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 700,
                  backgroundColor: whatsappPatient.riskLevel === 'High' ? '#fef2f2' : whatsappPatient.riskLevel === 'Medium' ? '#fff7ed' : '#fefce8',
                  color: whatsappPatient.riskLevel === 'High' ? '#dc2626' : whatsappPatient.riskLevel === 'Medium' ? '#ea580c' : '#ca8a04'
                }}>
                  {whatsappPatient.riskLevel} Risk
                </div>
              </div>
            </div>

            {/* Message Area */}
            <div style={{ flex: 1, padding: '20px 24px', overflowY: 'auto' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                Message Content
              </label>
              <textarea
                value={whatsappMessage}
                onChange={(e) => setWhatsappMessage(e.target.value)}
                style={{
                  width: '100%',
                  minHeight: '300px',
                  padding: '16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  fontFamily: 'monospace',
                  resize: 'vertical',
                  outline: 'none'
                }}
              />
              <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '8px' }}>
                {whatsappMessage.length} characters • You can edit the message before sending
              </p>
            </div>

            {/* Footer Actions */}
            <div style={{
              padding: '16px 24px',
              borderTop: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: '#f9fafb'
            }}>
              <button
                onClick={() => setWhatsappMessage(generateWhatsAppMessage(whatsappPatient))}
                style={{
                  padding: '10px 16px',
                  fontSize: '14px',
                  color: '#6b7280',
                  backgroundColor: 'transparent',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Reset to Template
              </button>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  onClick={() => setWhatsappModalOpen(false)}
                  style={{
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: '#374151',
                    backgroundColor: 'white',
                    border: '2px solid #d1d5db',
                    borderRadius: '10px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={sendWhatsAppMessage}
                  disabled={whatsappSending || !whatsappMessage.trim()}
                  style={{
                    padding: '12px 32px',
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'white',
                    backgroundColor: whatsappSending ? '#86efac' : '#22c55e',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: whatsappSending ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  {whatsappSending ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Send Message
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Escalation Modal */}
      {escalationModalOpen && escalationPatient && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '20px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 25px 50px rgba(0,0,0,0.25)'
            }}
          >
            {/* Header */}
            <div style={{
              padding: '20px 24px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#fef2f2'
            }}>
              <div style={{
                width: '44px',
                height: '44px',
                backgroundColor: '#dc2626',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Ambulance size={24} color="white" />
              </div>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#dc2626', margin: 0 }}>
                  Escalate to Hospital
                </h3>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
                  Patient: {escalationPatient.name}
                </p>
              </div>
            </div>

            {/* Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                  Select Hospital *
                </label>
                <select
                  value={escalationData.hospital}
                  onChange={(e) => setEscalationData({ ...escalationData, hospital: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '14px',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="">Select a hospital...</option>
                  <option value="District General Hospital">District General Hospital (15km)</option>
                  <option value="St. Mary's Rural Clinic">St. Mary's Rural Clinic (5km)</option>
                  <option value="City Trauma Center">City Trauma Center (45km)</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                  Urgency Level
                </label>
                <select
                  value={escalationData.urgency}
                  onChange={(e) => setEscalationData({ ...escalationData, urgency: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '14px',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Critical">🔴 Critical - Immediate Dispatch</option>
                  <option value="High">🟠 High - Within 1 hour</option>
                  <option value="Medium">🟡 Medium - Within 4 hours</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                  Reason for Escalation
                </label>
                <textarea
                  value={escalationData.reason}
                  onChange={(e) => setEscalationData({ ...escalationData, reason: e.target.value })}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '10px',
                    fontSize: '14px',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>

            {/* Footer */}
            <div style={{
              padding: '16px 24px',
              borderTop: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '12px'
            }}>
              <button
                onClick={() => setEscalationModalOpen(false)}
                style={{
                  padding: '12px 24px',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#374151',
                  backgroundColor: 'white',
                  border: '2px solid #d1d5db',
                  borderRadius: '10px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={submitEscalation}
                disabled={!escalationData.hospital || actionLoading === 'escalate'}
                style={{
                  padding: '12px 32px',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: 'white',
                  backgroundColor: escalationData.hospital ? '#dc2626' : '#fca5a5',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: escalationData.hospital ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {actionLoading === 'escalate' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Ambulance size={18} />
                    Confirm Escalation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#1f2937', margin: 0 }}>
              🚨 Alerts Dashboard
            </h1>
            <p style={{ fontSize: '15px', color: '#6b7280', marginTop: '8px' }}>
              Monitor and respond to patient alerts in real-time
            </p>
          </div>
          <select
            value={filterRisk}
            onChange={(e) => setFilterRisk(e.target.value)}
            style={{
              padding: '12px 20px',
              fontSize: '14px',
              fontWeight: 600,
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              backgroundColor: 'white',
              cursor: 'pointer',
              minWidth: '180px'
            }}
          >
            <option value="all">All Alerts ({stats.total})</option>
            <option value="HIGH">🔴 High Risk ({stats.high})</option>
            <option value="MEDIUM">🟠 Medium Risk ({stats.medium})</option>
            <option value="LOW">🟡 Low Risk</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {{
          label: 'Total Alerts',
          value: stats.total,
          icon: Bell,
          color: '#3b82f6',
          bgColor: '#eff6ff'
        },
        {
          label: 'High Risk',
          value: stats.high,
          icon: AlertTriangle,
          color: '#dc2626',
          bgColor: '#fef2f2'
        },
        {
          label: 'Medium Risk',
          value: stats.medium,
          icon: AlertTriangle,
          color: '#ea580c',
          bgColor: '#fff7ed'
        },
        {
          label: 'Escalated',
          value: stats.escalated,
          icon: Ambulance,
          color: '#7c3aed',
          bgColor: '#f5f3ff'
        }.map((stat, index) => (
          <div
            key={index}
            style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '24px',
              border: '2px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <p style={{ fontSize: '13px', color: '#6b7280', fontWeight: 600, margin: 0 }}>{stat.label}</p>
              <p style={{ fontSize: '36px', fontWeight: 800, color: stat.color, margin: '8px 0 0 0' }}>{stat.value}</p>
            </div>
            <div style={{
              width: '56px',
              height: '56px',
              backgroundColor: stat.bgColor,
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <stat.icon size={28} color={stat.color} />
            </div>
          </div>
        ))}
      </div>

      {/* Alerts List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {alertsLoading ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '20px',
            padding: '80px 40px',
            textAlign: 'center',
            border: '2px solid #e5e7eb'
          }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              border: '4px solid #e5e7eb',
              borderTopColor: '#3b82f6',
              borderRadius: '50%',
              margin: '0 auto 24px',
              animation: 'spin 1s linear infinite'
            }}></div>
            <p style={{ fontSize: '16px', color: '#6b7280', fontWeight: 500 }}>Loading alerts...</p>
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '20px',
            padding: '80px 40px',
            textAlign: 'center',
            border: '2px solid #e5e7eb'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              backgroundColor: '#d1fae5',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <CheckCircle size={40} color="#10b981" />
            </div>
            <p style={{ fontSize: '20px', fontWeight: 700, color: '#1f2937', margin: 0 }}>All Clear!</p>
            <p style={{ fontSize: '15px', color: '#6b7280', marginTop: '8px' }}>No active alerts at the moment</p>
          </div>
        ) : (
          filteredAlerts.map((alert: any, index: number) => {
            const risk = getRiskInfo(alert);
            const isEscalated = localEscalatedIds.includes(alert.id);
            const patientData = {
              id: alert.id || alert.patient_id,
              name: alert.name || alert.patient_name,
              phone: alert.phone || '+91-XXXXXXXXXX',
              condition: alert.condition || alert.diagnosis || alert.disease,
              riskLevel: (alert.risk_level || 'LOW').toUpperCase() === 'HIGH' ? 'High' : 
                         (alert.risk_level || 'LOW').toUpperCase() === 'MEDIUM' ? 'Medium' : 'Low',
              timeAgo: alert.timeAgo || 'Just now'
            };

            return (
              <div
                key={`alert-${patientData.id}-${index}`}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '20px',
                  border: '2px solid #e5e7eb',
                  borderLeft: `6px solid ${risk.color.replace('bg-', '').includes('red') ? '#dc2626' : risk.color.replace('bg-', '').includes('orange') ? '#ea580c' : '#eab308'}`,
                  overflow: 'hidden',
                  transition: 'box-shadow 0.2s',
                  cursor: 'default'
                }}
                onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 10px 40px rgba(0,0,0,0.08)'}
                onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
              >
                <div style={{ padding: '24px' }}>
                  {/* Alert Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                      <div style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '16px',
                        backgroundColor: risk.bgLight,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <AlertTriangle size={28} color={risk.color.replace('bg-', '').includes('red') ? '#dc2626' : risk.color.replace('bg-', '').includes('orange') ? '#ea580c' : '#eab308'} />
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                          <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#1f2937', margin: 0 }}>
                            {patientData.name}
                          </h3>
                          <span style={{
                            padding: '6px 14px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 700,
                            backgroundColor: risk.bgLight,
                            color: risk.color.replace('bg-', '').includes('red') ? '#dc2626' : risk.color.replace('bg-', '').includes('orange') ? '#ea580c' : '#eab308'
                          }}>
                            {risk.label}
                          </span>
                          {isEscalated && (
                            <span style={{
                              padding: '6px 14px',
                              borderRadius: '20px',
                              fontSize: '12px',
                              fontWeight: 700,
                              backgroundColor: '#f5f3ff',
                              color: '#7c3aed'
                            }}>
                              ✓ Escalated
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: '15px', color: '#4b5563', marginTop: '6px', fontWeight: 500 }}>
                          {patientData.condition}
                        </p>
                        <div style={{ display: 'flex', gap: '20px', marginTop: '12px', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#6b7280' }}>
                            <Clock size={14} />
                            {patientData.timeAgo}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#6b7280' }}>
                            <Phone size={14} />
                            {patientData.phone}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', paddingTop: '20px', borderTop: '1px solid #f3f4f6' }}>
                    {/* Call Button */}
                    <button
                      onClick={() => handleCall(patientData)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        padding: '14px 28px',
                        fontSize: '14px',
                        fontWeight: 700,
                        color: '#1f2937',
                        backgroundColor: '#ffffff',
                        border: '2px solid #d1d5db',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#dbeafe';
                        e.currentTarget.style.borderColor = '#3b82f6';
                        e.currentTarget.style.color = '#1d4ed8';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#ffffff';
                        e.currentTarget.style.borderColor = '#d1d5db';
                        e.currentTarget.style.color = '#1f2937';
                      }}
                    >
                      <Phone size={18} />
                      Call Patient Now
                    </button>

                    {/* WhatsApp Button */}
                    <button
                      onClick={() => handleWhatsApp(patientData)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        padding: '14px 28px',
                        fontSize: '14px',
                        fontWeight: 700,
                        color: '#ffffff',
                        backgroundColor: '#25D366',
                        border: '2px solid #22c55e',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#1ea952';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#25D366';
                      }}
                    >
                      <MessageCircle size={18} />
                      Send WhatsApp
                    </button>

                    {/* Escalate Button */}
                    {!isEscalated && (
                      <button
                        onClick={() => handleEscalate(patientData)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '10px',
                          padding: '14px 28px',
                          fontSize: '14px',
                          fontWeight: 700,
                          color: '#ffffff',
                          backgroundColor: '#dc2626',
                          border: '2px solid #b91c1c',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#b91c1c';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#dc2626';
                        }}
                      >
                        <Ambulance size={18} />
                        Escalate to Hospital
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes slideIn {
          from { transform: translateX(100px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
