// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract DiagnosisRegistry {
    struct Diagnosis {
        uint256 patientId;
        string disease;
        uint256 confidence;
        uint256 timestamp;
    }

    // Mapping from patientId to their history of diagnoses
    mapping(uint256 => Diagnosis[]) public patientDiagnoses;
    
    // Event to log when a diagnosis is recorded
    event DiagnosisRecorded(uint256 indexed patientId, string disease, uint256 confidence, uint256 timestamp);

    function recordDiagnosis(uint256 _patientId, string memory _disease, uint256 _confidence, uint256 _timestamp) public {
        Diagnosis memory newDiagnosis = Diagnosis({
            patientId: _patientId,
            disease: _disease,
            confidence: _confidence,
            timestamp: _timestamp
        });

        patientDiagnoses[_patientId].push(newDiagnosis);
        emit DiagnosisRecorded(_patientId, _disease, _confidence, _timestamp);
    }

    function getDiagnosisCount(uint256 _patientId) public view returns (uint256) {
        return patientDiagnoses[_patientId].length;
    }

    function getDiagnosis(uint256 _patientId) public view returns (string memory, uint256) {
        require(patientDiagnoses[_patientId].length > 0, "No diagnosis found for this patient");
        Diagnosis memory latest = patientDiagnoses[_patientId][patientDiagnoses[_patientId].length - 1];
        return (latest.disease, latest.confidence);
    }
    
    // Helper to get all diagnoses for a patient (caution with large arrays, but okay for hackathon)
    function getAllDiagnoses(uint256 _patientId) public view returns (Diagnosis[] memory) {
        return patientDiagnoses[_patientId];
    }
}
