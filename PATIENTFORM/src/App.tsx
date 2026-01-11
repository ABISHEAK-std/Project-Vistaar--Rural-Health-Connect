import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { PatientIntakeForm } from './components/PatientIntakeForm';

export default function App() {
  return (
    <>
      {/* Import Chakra Petch Font */}
      <link
        href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600;700&display=swap"
        rel="stylesheet"
      />
      
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <PatientIntakeForm />
        </div>
      </div>
    </>
  );
}
