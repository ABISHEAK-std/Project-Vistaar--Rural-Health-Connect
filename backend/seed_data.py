import sqlite3
import os

DB_FILE = 'patients.db'

def seed():
    if os.path.exists(DB_FILE):
        os.remove(DB_FILE)
        print("🗑️  Deleted existing database.")

    # Let the app initialize the DB schema
    from blockchain_service import init_db
    init_db()
    print("✨ Initialized new database schema.")

    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()

    # Seed Knowledge Articles (Global)
    print("🌱 Seeding Global Knowledge Articles...")
    articles = [
        (
            'Infectious Disease', 
            'Malaria', 
            'A mosquito-borne infectious disease that affects humans and other animals.',
            'Fever, Chills, Headache, Nausea, Vomiting, Muscle Pain, Fatigue',
            'Antimalarial medications (Artemisinin-based combination therapies), Rest, Hydration.',
            'HIGH'
        ),
        (
            'Infectious Disease', 
            'Dengue Fever', 
            'A mosquito-borne viral infection causing severe flu-like illness.',
            'High Fever, Headache, Rash, Muscle and Joint Pain, Pain behind eyes, Nausea',
            'No specific medicine. Pain relievers (Acetaminophen), Plenty of fluids, Rest. Avoid Aspirin.',
            'HIGH'
        ),
        (
            'Infectious Disease', 
            'Typhoid', 
            'A bacterial infection that can lead to high fever, diarrhea, and vomiting.',
            'High Fever, Weakness, Stomach Pain, Headache, Diarrhea or Constipation, Rash',
            'Antibiotics (Ciprofloxacin, Azithromycin), Fluids, Healthy Diet.',
            'MEDIUM'
        ),
        (
            'Respiratory', 
            'Pneumonia', 
            'Infection that inflames air sacs in one or both lungs, which may fill with fluid.',
            'Cough with phlegm, Fever, Chills, Difficulty Breathing, Chest Pain when breathing',
            'Antibiotics (if bacterial), Cough medicine, Fever reducers, Rest, Fluids.',
            'HIGH'
        ),
        (
            'Respiratory', 
            'Tuberculosis (TB)', 
            'A potentially serious infectious bacterial disease that mainly affects the lungs.',
            'Coughing for 3+ weeks, Coughing up blood, Chest pain, Weight loss, Night sweats, Fever',
            'Long course of Antibiotics (6-9 months). Strictly follow doctor\'s schedule.',
            'HIGH'
        ),
        (
            'Viral Infection', 
            'Common Cold', 
            'A common viral infection of the nose and throat.',
            'Runny nose, Sore throat, Cough, Congestion, Mild body aches, Sneezing',
            'Rest, Fluids, Over-the-counter cold medicines, Warm salt water gargle.',
            'LOW'
        ),
        (
            'Viral Infection', 
            'COVID-19', 
            'A disease caused by SARS-CoV-2 that can trigger what looks like a respiratory infection.',
            'Fever, Cough, Tiredness, Loss of taste or smell, Sore throat, Difficulty breathing',
            'Isolation, Rest, Fluids, Antivirals (if prescribed), Monitor oxygen levels.',
            'HIGH'
        ),
        (
            'Gastrointestinal', 
            'Cholera', 
            'An acute diarrheal illness caused by infection of the intestine with Vibrio cholerae bacteria.',
            'Severe watery diarrhea, Vomiting, Leg cramps, Rapid dehydration, Thirst',
            'Oral Rehydration Salts (ORS), Fluids, Antibiotics (in severe cases), Zinc supplements.',
            'HIGH'
        ),
        (
            'Gastrointestinal', 
            'Diarrhea', 
            'Loose, watery and possibly more-frequent bowel movements.',
            'Loose watery stools, Abdominal cramps, Fever, Bloating, Nausea',
            'Rehydration (ORS), Zinc supplements (for children), Probiotics, Bland diet (Bananas, Rice).',
            'MEDIUM'
        ),
        (
            'Chronic', 
            'Hypertension (High BP)', 
            'A condition in which the force of the blood against the artery walls is too high.',
            'Headache, Shortness of breath, Nosebleeds (often no symptoms)',
            'Lifestyle changes (Less salt, Exercise), Medication (ACE inhibitors, Diuretics).',
            'MEDIUM'
        ),
        (
            'Chronic', 
            'Diabetes Type 2', 
            'A chronic condition that affects the way the body processes blood sugar (glucose).',
            'Increased thirst, Frequent urination, Increased hunger, Fatigue, Blurred vision',
            'Healthy eating, Regular exercise, Diabetes medication or insulin therapy, Blood sugar monitoring.',
            'MEDIUM'
        ),
        (
            'Emergency', 
            'Snake Bite', 
            'Injury caused by a bite from a snake, often resulting in puncture wounds and envenomation.',
            'Puncture marks, Swelling, Severe pain, Nausea, Labored breathing, Blurred vision',
            'IMMEDIATE: Keep calm, Immobilize limb, Transport to hospital. DO NOT suck venom or cut wound.',
            'HIGH'
        ),
        (
            'Maternal Health', 
            'Anemia in Pregnancy', 
            'A condition in which you don\'t have enough healthy red blood cells to carry adequate oxygen.',
            'Fatigue, Weakness, Pale or yellowish skin, Irregular heartbeats, Shortness of breath',
            'Iron and Folic Acid supplements, Iron-rich foods (Green leafy vegetables, Jaggery, Beans).',
            'MEDIUM'
        )
    ]
    
    c.executemany('INSERT INTO knowledge_articles (category, title, content, symptoms, treatment, severity) VALUES (?, ?, ?, ?, ?, ?)', articles)
    
    conn.commit()
    conn.close()
    print("✅ Seed completed!")

if __name__ == '__main__':
    seed()
