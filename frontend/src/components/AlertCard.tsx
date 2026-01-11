import { Phone, MessageCircle, Ambulance, Clock, AlertTriangle, Loader2 } from 'lucide-react';

interface AlertCardProps {
  id: number;
  severity: 'High' | 'Medium' | 'Low';
  condition: string;
  timeAgo: string;
  patientName: string;
  patientPhone: string;
  isEscalated?: boolean;
  onCall: () => void;
  onWhatsApp: () => void;
  onEscalate: () => void;
  loadingAction?: string | null;
}

export function AlertCard({
  id,
  severity,
  condition,
  timeAgo,
  patientName,
  patientPhone,
  isEscalated = false,
  onCall,
  onWhatsApp,
  onEscalate,
  loadingAction
}: AlertCardProps) {
  const severityColors = {
    High: 'bg-red-50 border-red-200 text-red-700',
    Medium: 'bg-orange-50 border-orange-200 text-orange-700',
    Low: 'bg-yellow-50 border-yellow-200 text-yellow-700'
  };

  const severityBorder = {
    High: 'border-l-red-500',
    Medium: 'border-l-orange-500',
    Low: 'border-l-yellow-500'
  };

  return (
    <div className={`bg-white border border-gray-200 ${severityBorder[severity]} border-l-4 rounded-xl p-6 mb-4 shadow-sm hover:shadow-md transition-shadow`}>
      {/* Patient Info */}
      <div className="flex items-start justify-between mb-5">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h3 className="text-lg font-semibold text-gray-900">{patientName}</h3>
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${severityColors[severity]}`}>
              {severity} Risk
            </span>
            {isEscalated && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 border border-purple-300 text-purple-700">
                ✓ Escalated
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-3 font-medium">{condition}</p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{timeAgo}</span>
            </div>
            <div className="flex items-center gap-1">
              <Phone className="w-4 h-4" />
              <span>{patientPhone}</span>
            </div>
          </div>
        </div>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
          severity === 'High' ? 'bg-red-100' : severity === 'Medium' ? 'bg-orange-100' : 'bg-yellow-100'
        }`}>
          <AlertTriangle className={`w-6 h-6 ${
            severity === 'High' ? 'text-red-600' : severity === 'Medium' ? 'text-orange-600' : 'text-yellow-600'
          }`} />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 flex-wrap pt-4 border-t border-gray-100">
        {/* Call Button */}
        <button
          type="button"
          onClick={() => {
            console.log('Call clicked:', patientName);
            onCall();
          }}
          disabled={loadingAction === `${id}_call`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px 20px',
            fontSize: '14px',
            fontWeight: 600,
            color: '#1f2937',
            backgroundColor: '#ffffff',
            border: '2px solid #d1d5db',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            minWidth: '160px'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#eff6ff';
            e.currentTarget.style.borderColor = '#3b82f6';
            e.currentTarget.style.color = '#1d4ed8';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#ffffff';
            e.currentTarget.style.borderColor = '#d1d5db';
            e.currentTarget.style.color = '#1f2937';
          }}
        >
          {loadingAction === `${id}_call` ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Phone className="w-5 h-5" />
          )}
          Call Patient
        </button>

        {/* WhatsApp Button */}
        <button
          type="button"
          onClick={() => {
            console.log('WhatsApp clicked:', patientName);
            onWhatsApp();
          }}
          disabled={loadingAction === `${id}_whatsapp`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px 20px',
            fontSize: '14px',
            fontWeight: 600,
            color: '#ffffff',
            backgroundColor: '#22c55e',
            border: '2px solid #16a34a',
            borderRadius: '10px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            minWidth: '180px'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#16a34a';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#22c55e';
          }}
        >
          {loadingAction === `${id}_whatsapp` ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <MessageCircle className="w-5 h-5" />
          )}
          Send WhatsApp
        </button>

        {/* Escalate Button */}
        {!isEscalated && (
          <button
            type="button"
            onClick={() => {
              console.log('Escalate clicked:', patientName);
              onEscalate();
            }}
            disabled={loadingAction === `${id}_escalate`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 20px',
              fontSize: '14px',
              fontWeight: 600,
              color: '#ffffff',
              backgroundColor: '#dc2626',
              border: '2px solid #b91c1c',
              borderRadius: '10px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              minWidth: '180px'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#b91c1c';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#dc2626';
            }}
          >
            {loadingAction === `${id}_escalate` ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Ambulance className="w-5 h-5" />
            )}
            Escalate to Hospital
          </button>
        )}
      </div>
    </div>
  );
}
