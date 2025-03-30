import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

const Login = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("access_token", data.access);
                localStorage.setItem("refresh_token", data.refresh);
                navigate("/dashboard");
            } else {
                setError(data?.detail || "Usuário ou senha inválidos!");
            }
        } catch (error) {
            console.error("Erro na autenticação:", error);
            setError("Erro ao conectar ao servidor. Verifique sua conexão.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-blue-50 flex flex-col md:flex-row overflow-hidden">
            {/* Seção da Logo - Lado Esquerdo em Desktop, Topo em Mobile */}
            <div className="bg-blue-700 md:w-1/2 w-full py-8 md:py-0 flex flex-col justify-center items-center relative overflow-hidden">
                {/* Elementos decorativos */}
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500 rounded-full opacity-20"></div>
                    <div className="absolute bottom-20 right-10 w-40 h-40 bg-blue-500 rounded-full opacity-20"></div>
                    <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-blue-300 rounded-full opacity-10"></div>
                </div>
                
                {/* Logo com destaque */}
                <div className="z-10 p-8 flex flex-col items-center">
                    <img 
                        src="https://i.ibb.co/zHP5q3P1/logopaiefilho.png" 
                        alt="Logo da Empresa" 
                        className="md:h-96 h-72 w-auto drop-shadow-xl"
                    />
                    <h1 className="text-white text-2xl md:text-3xl font-bold mt-6 text-center"><b>Sistema de Gestão</b></h1>
                    <p className="text-blue-100 mt-2 text-center max-w-xs">Compras - Feiras - Créditos - Estoque</p>
                </div>
            </div>

            {/* Seção de Login - Lado Direito em Desktop, Embaixo em Mobile */}
            <div className="md:w-1/2 w-full flex items-center justify-center p-6 md:p-12 bg-white">
                <div className="w-full max-w-md">
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-gray-800">Bem-vindo(a) de volta</h2>
                        <p className="text-gray-600 mt-2">Acesse sua conta para continuar</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm flex items-center border-l-4 border-red-500">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Usuário</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Digite seu usuário"
                                    className="w-full pl-10 pr-4 py-3 border-0 border-b-2 border-gray-200 focus:border-blue-600 transition-colors bg-gray-50 rounded-t-lg focus:outline-none"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Senha</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                </div>
                                <input
                                    type="password"
                                    placeholder="Digite sua senha"
                                    className="w-full pl-10 pr-4 py-3 border-0 border-b-2 border-gray-200 focus:border-blue-600 transition-colors bg-gray-50 rounded-t-lg focus:outline-none"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                            <a 
                                href="/esqueci-senha" 
                                className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition"
                            >
                                Esqueceu sua senha?
                            </a>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`w-full py-4 px-4 rounded-lg font-medium text-white transition-all duration-300 ${isLoading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} shadow-md hover:shadow-lg flex items-center justify-center`}
                            >
                                {isLoading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Carregando...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                                        </svg>
                                        Entrar
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    {/* Rodapé */}
                    <footer className="mt-12 text-center text-gray-500 text-sm">
                        <p>© {new Date().getFullYear()} Sistema de Gestão. Todos os direitos reservados.</p>
                        <p className="mt-1">Desenvolvido por <strong className="text-gray-700">Erique Melo</strong></p>
                    </footer>
                </div>
            </div>
        </div>
    );
};

export default Login;