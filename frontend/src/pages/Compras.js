import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import API_BASE_URL from "../config";

const Compras = () => {
    const [compras, setCompras] = useState([]);
    const [fornecedor, setFornecedor] = useState("");
    const [valor, setValor] = useState("");
    const [dataPagamento, setDataPagamento] = useState("");
    const [metodoPagamento, setMetodoPagamento] = useState("dinheiro");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const registrosPorPagina = 20;

    // Função para renovar o token de acesso
    const refreshAccessToken = async () => {
        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) {
            console.error("Sem refresh token, redirecionando para login.");
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            window.location.href = "/login";
            return null;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refresh: refreshToken }),
            });

            if (!res.ok) throw new Error("Erro ao renovar token");
            const data = await res.json();
            localStorage.setItem("access_token", data.access);
            return data.access;
        } catch (err) {
            console.error("Erro ao tentar atualizar token:", err);
            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            window.location.href = "/login";
            return null;
        }
    };

    // Carregar compras pendentes
    const fetchCompras = async () => {
        let accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
            accessToken = await refreshAccessToken();
            if (!accessToken) return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/compras/`, {
                headers: {
                    "Authorization": `Bearer ${accessToken}`,
                },
            });

            if (res.status === 401) {
                accessToken = await refreshAccessToken();
                if (!accessToken) return;
                return fetchCompras(); // Chama novamente com novo token
            }

            const data = await res.json();
            setCompras(Array.isArray(data) ? data.filter(c => c.status === "pendente") : []);
        } catch (err) {
            console.error("Erro ao carregar compras:", err);
        }
    };

    useEffect(() => {
        fetchCompras();
    }, []);

    // Adicionar nova compra
    const handleAddCompra = async () => {
        if (!fornecedor || !valor || !dataPagamento) {
            alert("Preencha todos os campos obrigatórios!");
            return;
        }

        let accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
            accessToken = await refreshAccessToken();
            if (!accessToken) return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/compras/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    fornecedor,
                    valor: parseFloat(valor),
                    data_pagamento: dataPagamento,
                    metodo_pagamento: metodoPagamento,
                    status: "pendente"
                }),
            });

            const data = await res.json();
            setCompras([data, ...compras]);
            setFornecedor("");
            setValor("");
            setDataPagamento("");
        } catch (err) {
            console.error("Erro ao adicionar compra:", err);
        }
    };

    // Atualizar status da compra
    const handleUpdateStatus = async (id) => {
        let accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
            accessToken = await refreshAccessToken();
            if (!accessToken) return;
        }

        try {
            await fetch(`${API_BASE_URL}/api/compras/${id}/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ status: "pago" }),
            });
            setCompras(compras.filter(c => c.id !== id));
        } catch (err) {
            console.error("Erro ao atualizar status:", err);
        }
    };

    // Paginação
    const indiceInicial = (paginaAtual - 1) * registrosPorPagina;
    const comprasPaginadas = compras.slice(indiceInicial, indiceInicial + registrosPorPagina);
    const totalPaginas = Math.ceil(compras.length / registrosPorPagina);

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Registro de Compras</h1>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Formulário de Cadastro */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex items-center mb-6">
                                <div className="bg-blue-500 w-2 h-8 rounded-full mr-3"></div>
                                <h2 className="text-xl font-semibold text-gray-700">Nova Compra</h2>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Fornecedor*</label>
                                    <input
                                        type="text"
                                        placeholder="Nome do fornecedor"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={fornecedor}
                                        onChange={(e) => setFornecedor(e.target.value)}
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$)*</label>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={valor}
                                        onChange={(e) => setValor(e.target.value)}
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Data de Pagamento*</label>
                                    <input
                                        type="date"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={dataPagamento}
                                        onChange={(e) => setDataPagamento(e.target.value)}
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Método de Pagamento</label>
                                    <select
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={metodoPagamento}
                                        onChange={(e) => setMetodoPagamento(e.target.value)}
                                    >
                                        <option value="dinheiro">Dinheiro</option>
                                        <option value="cheque">Cheque</option>
                                        <option value="credito">Cartão de Crédito</option>
                                    </select>
                                </div>
                                
                                <button
                                    onClick={handleAddCompra}
                                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-300 font-medium mt-2 shadow-md hover:shadow-lg"
                                >
                                    Adicionar Compra
                                </button>
                            </div>
                        </div>

                        {/* Tabela de Compras Pendentes */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center">
                                    <div className="bg-red-500 w-2 h-8 rounded-full mr-3"></div>
                                    <h2 className="text-xl font-semibold text-gray-700">Compras Pendentes</h2>
                                </div>
                                <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                    {compras.length} {compras.length === 1 ? 'item' : 'itens'}
                                </span>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fornecedor</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Método</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ação</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {comprasPaginadas.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                                                    Nenhuma compra pendente no momento.
                                                </td>
                                            </tr>
                                        ) : (
                                            comprasPaginadas.map((compra) => (
                                                <tr key={compra.id} className="hover:bg-gray-50 transition">
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{compra.fornecedor}</td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-green-600 font-medium">
                                                        R$ {parseFloat(compra.valor).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                        {new Date(compra.data_pagamento).toLocaleDateString('pt-BR')}
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 capitalize">
                                                        {compra.metodo_pagamento}
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                                                            Pendente
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <button
                                                            onClick={() => handleUpdateStatus(compra.id)}
                                                            className="flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition text-sm font-medium shadow hover:shadow-md"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                            Marcar como Pago
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Paginação */}
                            {totalPaginas > 1 && (
                                <div className="flex justify-center mt-6">
                                    <nav className="inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                        <button
                                            onClick={() => setPaginaAtual(p => Math.max(1, p - 1))}
                                            disabled={paginaAtual === 1}
                                            className="px-3 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            &larr;
                                        </button>
                                        
                                        {[...Array(totalPaginas)].map((_, index) => (
                                            <button
                                                key={index}
                                                className={`px-4 py-2 border border-gray-300 text-sm font-medium ${
                                                    paginaAtual === index + 1 
                                                        ? "bg-blue-600 text-white border-blue-600" 
                                                        : "bg-white text-gray-700 hover:bg-gray-50"
                                                }`}
                                                onClick={() => setPaginaAtual(index + 1)}
                                            >
                                                {index + 1}
                                            </button>
                                        ))}
                                        
                                        <button
                                            onClick={() => setPaginaAtual(p => Math.min(totalPaginas, p + 1))}
                                            disabled={paginaAtual === totalPaginas}
                                            className="px-3 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            &rarr;
                                        </button>
                                    </nav>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Compras;