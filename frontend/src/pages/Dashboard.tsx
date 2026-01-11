import { AlertCard } from '../components/AlertCard';
import { StatsCard } from '../components/StatsCard';
import { PatientTable } from '../components/PatientTable';
import { QuickActions } from '../components/QuickActions';
import { QuickPatientIntake } from '../components/QuickPatientIntake';
import { CallModal } from '../components/CallModal';
import { WhatsAppModal } from '../components/WhatsAppModal';
import { TrendingUp, MessageCircle, FileText, Ambulance, Loader2, AlertTriangle } from 'lucide-react';
import { usePatients } from '../hooks/usePatients';
import { useAlerts } from '../hooks/useAlerts';
import { useEffect, useState } from 'react';
import * as StatsAPI from '../api/stats';
import client from '../api/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { useToast } from '../components/ui/toast';

export default function Dashboard() {
    const { fetchRecentPatients } = usePatients();
    const { fetchHighRiskAlerts, alerts, loading: alertsLoading } = useAlerts();
    const [recentPatients, setRecentPatients] = useState<any[]>([]);
    const [stats, setStats] = useState({
        patientsToday: 0,
        highRiskCount: 0,
        whatsappSent: 0,
        blockchainRecords: 0
    });

    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [escalationModalOpen, setEscalationModalOpen] = useState(false);
    const [callModalOpen, setCallModalOpen] = useState(false);
    const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [selectedPatientForCall, setSelectedPatientForCall] = useState<any>(null);
    const [selectedPatientForWhatsApp, setSelectedPatientForWhatsApp] = useState<any>(null);
    const [escalationData, setEscalationData] = useState({ hospital: '', reason: '', urgency: 'Critical' });
    const [localEscalatedIds, setLocalEscalatedIds] = useState<number[]>([]);
    const [whatsappSending, setWhatsappSending] = useState(false);
    const { showToast, ToastContainer } = useToast();

    useEffect(() => {
        const loadData = async () => {
            const patients = await fetchRecentPatients();
            setRecentPatients(patients || []);
            fetchHighRiskAlerts();
            refreshStats();
        };
        loadData();
    }, [fetchRecentPatients, fetchHighRiskAlerts]);

    const refreshStats = async () => {
        try {
            const statsData = await StatsAPI.getStatsSummary();
            if (statsData) setStats(statsData);
        } catch (e) {
            console.error("Failed to load stats", e);
        }
    };

    const handleCall = (patient: any) => {
        console.log('===== CALL FUNCTION TRIGGERED =====');
        console.log('Patient:', patient);
        setSelectedPatientForCall(patient);
        setCallModalOpen(true);
    };

    const handleCallConfirm = async () => {
        if (!selectedPatientForCall) return;
        setActionLoading(selectedPatientForCall.id + '_call');
        
        try {
            await client.post('/api/actions/log', {
                type: 'CALL_INITIATED',
                patientId: selectedPatientForCall.id,
                patientName: selectedPatientForCall.name,
                userId: 'current_user',
                timestamp: new Date().toISOString()
            });

            setCallModalOpen(false);
            showToast(`Calling ${selectedPatientForCall.name}...`, 'info');

            setTimeout(() => {
                window.location.href = `tel:${selectedPatientForCall.phone || '911'}`;
            }, 500);
        } catch (error) {
            console.error('Call logging error:', error);
            showToast('Failed to log call action', 'error');
        } finally {
            setTimeout(() => {
                setActionLoading(null);
                setSelectedPatientForCall(null);
            }, 1000);
        }
    };

    const handleWhatsApp = (patient: any) => {
        console.log('===== WHATSAPP FUNCTION TRIGGERED =====');
        console.log('Patient:', patient);
        setSelectedPatientForWhatsApp(patient);
        setWhatsappModalOpen(true);
    };

    const handleWhatsAppSend = async (message: string) => {
        if (!selectedPatientForWhatsApp) return;
        setWhatsappSending(true);
        
        try {
            const response = await client.post('/api/actions/whatsapp', {
                patientId: selectedPatientForWhatsApp.id,
                patientName: selectedPatientForWhatsApp.name,
                phone: selectedPatientForWhatsApp.phone,
                message: message,
                riskLevel: selectedPatientForWhatsApp.riskLevel,
                diagnosis: selectedPatientForWhatsApp.condition
            });

            if (response.data.status === 'sent') {
                showToast(`WhatsApp sent successfully to ${selectedPatientForWhatsApp.name}`, 'success');
                refreshStats();
                fetchHighRiskAlerts();
            }
        } catch (error: any) {
            console.error('WhatsApp send error:', error);
            showToast(error.response?.data?.error || 'Failed to send WhatsApp', 'error');
        } finally {
            setWhatsappSending(false);
            setSelectedPatientForWhatsApp(null);
        }
    };

    const openEscalationModal = (patient: any) => {
        console.log('===== ESCALATE FUNCTION TRIGGERED =====');
        console.log('Patient:', patient);
        setSelectedPatient(patient);
        setEscalationData({ 
            hospital: '', 
            reason: `Critical condition: ${patient.condition}. Immediate medical intervention required.`, 
            urgency: 'Critical' 
        });
        setEscalationModalOpen(true);
    };

    const handleEscalateSubmit = async () => {
        if (!selectedPatient || !escalationData.hospital) {
            showToast('Please select a hospital', 'error');
            return;
        }
        setActionLoading('escalate_submit');
        
        try {
            const response = await client.post('/api/actions/escalate', {
                patientId: selectedPatient.id,
                patientName: selectedPatient.name,
                phone: selectedPatient.phone,
                diagnosis: selectedPatient.condition,
                riskLevel: selectedPatient.riskLevel,
                hospital: escalationData.hospital,
                reason: escalationData.reason,
                urgency: escalationData.urgency,
                escalatedBy: 'current_user',
                escalatedAt: new Date().toISOString()
            });

            if (response.data.status === 'escalated') {
                setLocalEscalatedIds(prev => [...prev, selectedPatient.id]);
                setEscalationModalOpen(false);
                showToast(`${selectedPatient.name} escalated to ${escalationData.hospital}. Hospital notified.`, 'success');
                fetchHighRiskAlerts();
                refreshStats();
            }
        } catch (error: any) {
            console.error('Escalation error:', error);
            showToast(error.response?.data?.error || 'Escalation failed', 'error');
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <>
            <ToastContainer />
            
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-[#030213]">Real-time High-Risk Alerts</h2>
                <p className="text-sm text-[#717182] mt-1">Monitor and respond to critical patient cases</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <div>
                        {alertsLoading ? (
                            <div className="bg-white rounded-lg border border-[#E5E5E8] p-12 text-center">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                <p className="text-[#717182]">Loading alerts...</p>
                            </div>
                        ) : alerts.length > 0 ? (
                            <div className="space-y-4">
                                {alerts.map((alert: any, i: number) => {
                                    const isEscalated = alert.escalateTime || localEscalatedIds.includes(alert.id);
                                    
                                    let displayRiskLevel: 'High' | 'Medium' | 'Low' = 'Low';
                                    if (alert.risk_level === 'HIGH' || alert.riskLevel === 'high') {
                                        displayRiskLevel = 'High';
                                    } else if (alert.risk_level === 'MEDIUM' || alert.riskLevel === 'medium') {
                                        displayRiskLevel = 'Medium';
                                    }

                                    const patientData = {
                                        id: alert.id || alert.patient_id,
                                        name: alert.name || alert.patient_name,
                                        phone: alert.phone,
                                        condition: alert.condition || alert.diagnosis || alert.disease,
                                        riskLevel: displayRiskLevel,
                                        timeAgo: alert.timeAgo || 'Just now'
                                    };
                                    
                                    return (
                                        <AlertCard
                                            key={`alert-${patientData.id}-${i}`}
                                            id={patientData.id}
                                            severity={displayRiskLevel}
                                            condition={patientData.condition}
                                            timeAgo={patientData.timeAgo}
                                            patientName={patientData.name}
                                            patientPhone={patientData.phone}
                                            isEscalated={isEscalated}
                                            onCall={() => handleCall(patientData)}
                                            onWhatsApp={() => handleWhatsApp(patientData)}
                                            onEscalate={() => openEscalationModal(patientData)}
                                            loadingAction={actionLoading}
                                        />
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="bg-white rounded-lg border border-[#E5E5E8] p-12 text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <AlertTriangle className="w-8 h-8 text-gray-400" />
                                </div>
                                <p className="text-[#717182] font-medium">No active high-risk alerts</p>
                                <p className="text-xs text-[#717182] mt-1">All patients are currently stable</p>
                            </div>
                        )}
                    </div>

                    <QuickPatientIntake />
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-3">
                        <StatsCard label="Patients Today" value={stats.patientsToday.toString()} icon={<TrendingUp className="w-4 h-4" />} />
                        <StatsCard label="High-Risk Count" value={alerts.length.toString()} icon={<TrendingUp className="w-4 h-4" />} />
                        <StatsCard label="WhatsApp Sent" value={stats.whatsappSent.toString()} icon={<MessageCircle className="w-4 h-4" />} />
                        <StatsCard label="Blockchain Records" value={stats.blockchainRecords.toString()} icon={<FileText className="w-4 h-4" />} />
                    </div>
                    <PatientTable patients={recentPatients} />
                    <QuickActions />
                </div>
            </div>

            {selectedPatientForCall && (
                <CallModal
                    open={callModalOpen}
                    onClose={() => {
                        setCallModalOpen(false);
                        setSelectedPatientForCall(null);
                    }}
                    patientName={selectedPatientForCall.name}
                    patientPhone={selectedPatientForCall.phone}
                    onConfirm={handleCallConfirm}
                />
            )}

            {selectedPatientForWhatsApp && (
                <WhatsAppModal
                    open={whatsappModalOpen}
                    onClose={() => {
                        setWhatsappModalOpen(false);
                        setSelectedPatientForWhatsApp(null);
                    }}
                    patientName={selectedPatientForWhatsApp.name}
                    patientPhone={selectedPatientForWhatsApp.phone}
                    diagnosis={selectedPatientForWhatsApp.condition}
                    riskLevel={selectedPatientForWhatsApp.riskLevel}
                    onSend={handleWhatsAppSend}
                    loading={whatsappSending}
                />
            )}

            <Dialog open={escalationModalOpen} onOpenChange={setEscalationModalOpen}>
                <DialogContent className="sm:max-w-[550px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600 text-lg">
                            <Ambulance className="w-5 h-5" />
                            Escalate Case to Hospital
                        </DialogTitle>
                        <DialogDescription className="text-sm">
                            This action will notify the receiving hospital and update the patient's alert status. 
                            <strong className="text-gray-700"> Patient: {selectedPatient?.name}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    
                    <div className="grid gap-5 py-4">
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <span className="text-gray-500">Diagnosis:</span>
                                    <p className="font-medium text-gray-900">{selectedPatient?.condition}</p>
                                </div>
                                <div>
                                    <span className="text-gray-500">Phone:</span>
                                    <p className="font-medium text-gray-900">{selectedPatient?.phone}</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="hospital" className="text-sm font-semibold">
                                Receiving Hospital <span className="text-red-500">*</span>
                            </Label>
                            <Select value={escalationData.hospital} onValueChange={(val: string) => setEscalationData({ ...escalationData, hospital: val })}>
                                <SelectTrigger id="hospital"><SelectValue placeholder="Select Hospital" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="District General Hospital">District General Hospital (15km) - Full ICU</SelectItem>
                                    <SelectItem value="St. Mary's Rural Clinic">St. Mary's Rural Clinic (5km) - Basic Emergency</SelectItem>
                                    <SelectItem value="City Trauma Center">City Trauma Center (45km) - Advanced Care</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="urgency" className="text-sm font-semibold">Urgency Level <span className="text-red-500">*</span></Label>
                            <Select value={escalationData.urgency} onValueChange={(val: string) => setEscalationData({ ...escalationData, urgency: val })}>
                                <SelectTrigger id="urgency"><SelectValue placeholder="Select Urgency" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Critical">🔴 Critical - Immediate Dispatch</SelectItem>
                                    <SelectItem value="High">🟠 High - Within 1 hour</SelectItem>
                                    <SelectItem value="Medium">🟡 Medium - Within 4 hours</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="reason" className="text-sm font-semibold">Escalation Reason</Label>
                            <Textarea id="reason" value={escalationData.reason} onChange={(e) => setEscalationData({ ...escalationData, reason: e.target.value })} rows={4} />
                        </div>
                    </div>

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setEscalationModalOpen(false)} disabled={actionLoading === 'escalate_submit'}>Cancel</Button>
                        <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={handleEscalateSubmit} disabled={!escalationData.hospital || actionLoading === 'escalate_submit'}>
                            {actionLoading === 'escalate_submit' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Confirm Escalation
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <footer className="mt-8 pt-6 border-t border-[#E5E5E8]">
                <div className="flex justify-between items-center text-xs text-[#717182]">
                    <p>© 2026 Rural Health Connect</p>
                    <p>© 2026 Rural Health Connect. All rights reserved.</p>
                </div>
            </footer>
        </>
    );
}
