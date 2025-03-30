import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Layout = ({ children }) => {
    const navigate = useNavigate();
    const [menuAberto, setMenuAberto] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        navigate("/login");
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            {/* CABEÇALHO MODERNO */}
            <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
                <div className="container mx-auto px-4 py-3">
                    <div className="flex justify-between items-center">
                        {/* Logo/Título */}
                        <div className="flex items-center space-x-2">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                            </svg>
                            <h1 className="text-xl font-bold tracking-tight">Painel de Controle</h1>
                        </div>

                        {/* Menu Desktop */}
                        <nav className="hidden md:flex items-center space-x-1">
                            <NavLink to="/dashboard">Início</NavLink>
                            <NavLink to="/compras">Compras</NavLink>
                            <NavLink to="/feiras">Feiras</NavLink>
                            <NavLink to="/estoque">Estoque</NavLink>
                            <NavLink to="/financeiro">Financeiro</NavLink>
                            <NavLink to="/credito">Fiados</NavLink>
                            <button 
                                onClick={handleLogout}
                                className="ml-4 flex items-center space-x-1 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-all duration-300 shadow hover:shadow-md"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                                <span>Sair</span>
                            </button>
                        </nav>

                        {/* Menu Mobile - Hamburger */}
                        <button 
                            className="md:hidden p-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
                            onClick={() => setMenuAberto(!menuAberto)}
                        >
                            {menuAberto ? (
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            )}
                        </button>
                    </div>
                </div>

                {/* Menu Mobile - Dropdown */}
                {menuAberto && (
                    <div className="md:hidden bg-blue-700 px-4 pb-4 space-y-2 animate-fadeIn">
                        <MobileNavLink to="/dashboard" onClick={() => setMenuAberto(false)}>Início</MobileNavLink>
                        <MobileNavLink to="/compras" onClick={() => setMenuAberto(false)}>Compras</MobileNavLink>
                        <MobileNavLink to="/feiras" onClick={() => setMenuAberto(false)}>Feiras</MobileNavLink>
                        <MobileNavLink to="/estoque" onClick={() => setMenuAberto(false)}>Estoque</MobileNavLink>
                        <MobileNavLink to="/financeiro" onClick={() => setMenuAberto(false)}>Financeiro</MobileNavLink>
                        <MobileNavLink to="/credito" onClick={() => setMenuAberto(false)}>Fiados</MobileNavLink>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center space-x-2 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg mt-2 transition-colors duration-300"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            <span>Sair</span>
                        </button>
                    </div>
                )}
            </header>

            {/* CONTEÚDO PRINCIPAL */}
            <main className="flex-grow container mx-auto px-4 py-6">
                {children}
            </main>

            {/* RODAPÉ MODERNO */}
            <footer className="bg-gray-800 text-gray-300 py-4 shadow-inner">
                <div className="container mx-auto px-4 text-center">
                    <div className="flex flex-col md:flex-row justify-center items-center space-y-2 md:space-y-0 md:space-x-4">
                        <span>© {new Date().getFullYear()} Sistema de Gestão</span>
                        <span className="hidden md:inline">•</span>
                        <span>Desenvolvido por <strong className="text-white">Erique Melo</strong></span>
                        <span className="hidden md:inline">•</span>
                        <span>Todos os direitos reservados</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

// Componente para links de navegação no desktop
const NavLink = ({ to, children }) => (
    <Link 
        to={to}
        className="px-4 py-2 rounded-lg transition-all duration-300 hover:bg-blue-700 hover:shadow-inner flex items-center"
        activeClassName="bg-blue-700 shadow-inner"
    >
        {children}
    </Link>
);

// Componente para links de navegação no mobile
const MobileNavLink = ({ to, onClick, children }) => (
    <Link 
        to={to}
        onClick={onClick}
        className="block px-4 py-2 rounded hover:bg-blue-600 transition-colors duration-300"
        activeClassName="bg-blue-600"
    >
        {children}
    </Link>
);

export default Layout;