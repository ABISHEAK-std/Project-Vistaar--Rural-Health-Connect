import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Outlet } from 'react-router-dom';

export default function Layout() {
    return (
        <div className="min-h-screen bg-[#F9F9FB]">
            <Sidebar activeItem="" />
            <Header />

            <main className="ml-40 mt-14 p-6 overflow-auto">
                <Outlet />
            </main>
        </div>
    );
}
