import { MessageCircle, FileText, Edit, CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react';
import exampleImage from 'figma:asset/563006cd352a393b30ab3226195fa0fc5ff1d761.png';

export function PatientProfile() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-8 mb-6">
      {/* Patient Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex gap-4">
          <img 
            src={exampleImage} 
            alt="Priya Sharma" 
            className="w-16 h-16 rounded-full object-cover"
          />
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-1">Priya Sharma</h2>
            <p className="text-gray-600">+91 98765 43210 • Mangalpur</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <span className="px-4 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-medium">
            Low Risk
          </span>
          <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
            Common Cold
          </span>
        </div>
      </div>
      
      {/* Patient Info Grid */}
      <div className="grid grid-cols-3 gap-8 mb-8">
        <div>
          <p className="text-sm text-gray-500 mb-1">Latest Diagnosis</p>
          <p className="text-base font-semibold text-gray-900">Common Cold</p>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Risk Level</p>
          <p className="text-base font-semibold text-gray-900">Low</p>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Last Contact</p>
          <p className="text-base font-semibold text-gray-900">2 days ago</p>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <button className="flex items-center gap-2 px-4 py-2.5 bg-[#25D366] text-white rounded-lg hover:bg-[#20BD5A] transition-colors font-medium text-sm">
          <MessageCircle className="w-4 h-4" />
          Send Follow-up WhatsApp
        </button>
        
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm">
          <FileText className="w-4 h-4" />
          Record New Diagnosis
        </button>
        
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm">
          <Edit className="w-4 h-4" />
          Edit Patient Information
        </button>
        
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm">
          <CheckCircle className="w-4 h-4" />
          Mark as Resolved
        </button>
        
        <button className="flex items-center gap-2 px-4 py-2.5 bg-[#EF4444] text-white rounded-lg hover:bg-[#DC2626] transition-colors font-medium text-sm">
          <AlertTriangle className="w-4 h-4" />
          Escalate to Hospital
        </button>
        
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm">
          <ExternalLink className="w-4 h-4" />
          View on Blockchain Explorer
        </button>
      </div>
    </div>
  );
}
