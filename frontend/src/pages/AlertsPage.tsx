import { Bell, AlertTriangle, MessageCircle, Ambulance, X, MapPin, Phone, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAlerts } from '../hooks/useAlerts';
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import client from '../api/client';

export default function AlertsPage() {
    const { alerts, loading, fetchHighRiskAlerts } = useAlerts();
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [escalationModalOpen, setEscalationModalOpen] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [escalationData, setEscalationData] = useState({ hospital: '', reason: '', urgency: 'High' });
    const [localEscalatedIds, setLocalEscalatedIds] = useState<number[]>([]);

    useEffect(() => {
        fetchHighRiskAlerts();
        const interval = setInterval(fetchHighRiskAlerts, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [fetchHighRiskAlerts]);

    const handleCall = async (patient: any) => {
        setActionLoading(patient.id + '_call');
        try {
            await client.post('/api/actions/log', {
                type: 'CALL_INITIATED',
                patientId: patient.id,
                userId: 'current_user' // Replace with actual user context
            });
            window.location.href = `tel:${patient.phone || '911'}`;
            // Simulate success UI since tel: is immediate
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoading(null);
        }
    };

    const handleWhatsApp = async (patient: any) => {
        setActionLoading(patient.id + '_whatsapp');
        try {
            await client.post('/api/actions/whatsapp', {
                patientName: patient.name,
                phone: patient.phone,
                message: `URGENT: High risk alert for ${patient.condition}. Immediate action required.`
            });
            alert(`WhatsApp sent to ${patient.name}`); // Replace with Toast in production
        } catch (error) {
            console.error(error);
            alert('Failed to send WhatsApp');
        } finally {
            setActionLoading(null);
        }
    };

    const openEscalationModal = (patient: any) => {
        setSelectedPatient(patient);
        setEscalationData({ hospital: '', reason: `Critical condition: ${patient.condition}`, urgency: 'High' });
        setEscalationModalOpen(true);
    };

    const handleEscalateSubmit = async () => {
        if (!selectedPatient) return;
        setActionLoading('escalate_submit');
        try {
            await client.post('/api/actions/escalate', {
                patientId: selectedPatient.id,
                ...escalationData
            });
            setLocalEscalatedIds(prev => [...prev, selectedPatient.id]);
            setEscalationModalOpen(false);
            alert(`Patient ${selectedPatient.name} escalated to ${escalationData.hospital}`);
        } catch (error) {
            console.error(error);
            alert('Escalation failed');
        } finally {
            setActionLoading(null);
        }
    };

    const displayAlerts = alerts;

    return (
        <div className="flex gap-6 h-full relative">
            {/* Alerts Section */}
            <div className="flex-1">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900">Alerts</h2>
                    <div className="flex gap-3">
                        <Button variant="outline" className="text-sm">
                            <Bell className="w-4 h-4 mr-2" />
                            Acknowledge All Alerts
                        </Button>
                        <Button variant="outline" className="text-sm">
                            <MessageCircle className="w-4 h-4 mr-2" />
                            Send Mass Notification
                        </Button>
                    </div>
                </div>

                {/* Alert Cards */}
                <div className="space-y-4">
                    {loading && alerts.length === 0 && <p>Loading alerts...</p>}
                    {displayAlerts.map((patient: any) => {
                        const isEscalated = patient.escalateTime || localEscalatedIds.includes(patient.id);
                        return (
                            <div key={patient.id} className={`bg-white rounded-lg border-l-4 shadow-sm border border-gray-200 transition-all ${isEscalated ? 'border-l-orange-500 bg-orange-50/10' : 'border-l-red-500'}`}>
                                <div className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex gap-4">
                                            <div className="relative">
                                                <img
                                                    src={patient.avatar || 'https://via.placeholder.com/100'}
                                                    alt={patient.name}
                                                    className="w-11 h-11 rounded-full object-cover flex-shrink-0"
                                                />
                                                {isEscalated && (
                                                    <div className="absolute -top-1 -right-1 bg-orange-500 rounded-full p-0.5 border-2 border-white text-white">
                                                        <Ambulance className="w-3 h-3" />
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="text-base font-semibold text-gray-900">{patient.name}</h3>
                                                <p className="text-sm text-gray-600 mt-0.5">{patient.condition}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <Badge
                                                variant="outline"
                                                className={`
                                            ${patient.riskLevel === 'high' ? 'bg-red-50 text-red-700 border-red-200' : ''}
                                            ${patient.riskLevel === 'medium' ? 'bg-orange-50 text-orange-700 border-orange-200' : ''}
                                            ${patient.riskLevel === 'low' ? 'bg-green-50 text-green-700 border-green-200' : ''}
                                            `}
                                            >
                                                {patient.riskLevel === 'high' ? 'High Risk' : patient.riskLevel === 'medium' ? 'Medium Risk' : 'Low Risk'}
                                            </Badge>
                                            {isEscalated && (
                                                <span className="text-xs font-bold text-orange-600 uppercase tracking-wide flex items-center gap-1">
                                                    <CheckCircle className="w-3 h-3" /> Escalated
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-8 mb-3 text-sm">
                                        <div>
                                            <span className="text-gray-600">Confidence: </span>
                                            <span className="font-semibold text-gray-900">{patient.confidence}%</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Diagnosed: </span>
                                            <span className="text-gray-900">{patient.diagnosed}</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 mb-3 text-sm">
                                        <MapPin className="w-4 h-4 text-gray-500" />
                                        <span className="text-gray-700">{patient.location}</span>
                                    </div>

                                    <div className="flex flex-wrap gap-2.5 mb-3 pt-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-sm h-9 border-blue-200 text-blue-700 hover:bg-blue-50"
                                            onClick={() => handleCall(patient)}
                                            disabled={!!actionLoading}
                                        >
                                            {actionLoading === patient.id + '_call' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Phone className="w-4 h-4 mr-2" />}
                                            Call Patient Now
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-sm h-9 border-green-200 text-green-700 hover:bg-green-50"
                                            onClick={() => handleWhatsApp(patient)}
                                            disabled={!!actionLoading}
                                        >
                                            {actionLoading === patient.id + '_whatsapp' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <MessageCircle className="w-4 h-4 mr-2" />}
                                            Send Urgent WhatsApp
                                        </Button>
                                        {!isEscalated && (
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                className="text-sm h-9 bg-red-600 hover:bg-red-700 text-white"
                                                onClick={() => openEscalationModal(patient)}
                                            >
                                                <Ambulance className="w-4 h-4 mr-2" />
                                                Escalate to Hospital
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Right Sidebar - Patient Location Map */}
            <div className="w-80 bg-white border-l border-gray-200 p-6 flex-shrink-0 hidden xl:block">
                <div className="flex flex-col items-center justify-center h-64 bg-gray-50 rounded-lg border border-gray-200 p-6 sticky top-6">
                    <div className="w-16 h-16 mb-4 text-gray-400">
                        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M32 8C23.1634 8 16 15.1634 16 24C16 35 32 56 32 56C32 56 48 35 48 24C48 15.1634 40.8366 8 32 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <circle cx="32" cy="24" r="6" stroke="currentColor" strokeWidth="2" />
                        </svg>
                    </div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2">Patient Location Map</h3>
                    <p className="text-sm text-gray-600 text-center leading-relaxed">
                        interactive map visualization for quick dispatch and optimized health worker routes.
                    </p>
                </div>
            </div>

            {/* Escalation Modal */}
            <Dialog open={escalationModalOpen} onOpenChange={setEscalationModalOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <Ambulance className="w-5 h-5" />
                            Escalate Case to Hospital
                        </DialogTitle>
                        <DialogDescription>
                            This action will notify the nearest hospital and dispatch emergency services for <strong>{selectedPatient?.name}</strong>.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="hospital">Receiving Hospital</Label>
                            <Select
                                value={escalationData.hospital}
                                onValueChange={(val) => setEscalationData({ ...escalationData, hospital: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Hospital" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="District General Hospital">District General Hospital (15km)</SelectItem>
                                    <SelectItem value="St. Mary's Rural Clinic">St. Mary's Rural Clinic (5km)</SelectItem>
                                    <SelectItem value="City Trauma Center">City Trauma Center (45km)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="urgency">Urgency Level</Label>
                            <Select
                                value={escalationData.urgency}
                                onValueChange={(val) => setEscalationData({ ...escalationData, urgency: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Urgency" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Critical">Critical (Immediate Dispatch)</SelectItem>
                                    <SelectItem value="High">High (Within 1 hour)</SelectItem>
                                    <SelectItem value="Medium">Medium (Within 4 hours)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="reason">Escalation Reason</Label>
                            <Textarea
                                id="reason"
                                value={escalationData.reason}
                                onChange={(e) => setEscalationData({ ...escalationData, reason: e.target.value })}
                                placeholder="Describe the patient's condition..."
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEscalationModalOpen(false)}>Cancel</Button>
                        <Button
                            className="bg-red-600 hover:bg-red-700 text-white"
                            onClick={handleEscalateSubmit}
                            disabled={!escalationData.hospital || actionLoading === 'escalate_submit'}
                        >
                            {actionLoading === 'escalate_submit' && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Confirm Escalation
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
