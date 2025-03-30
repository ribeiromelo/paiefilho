import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import API_BASE_URL from "../config";

const Estoque = () => {
    const [produtos, setProdutos] = useState([]);
    const [logs, setLogs] = useState([]);
    const [nome, setNome] = useState("");
    const [quantidade, setQuantidade] = useState("");
    const [unidade, setUnidade] = useState("sacas");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [editandoId, setEditandoId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const registrosPorPagina = 20;

    const token = localStorage.getItem("access_token");

    // Carregar produtos e logs
    useEffect(() => {
        const carregarDados = async () => {
            setLoading(true);
            setError("");
            
            try {
                // Carrega produtos
                const resProdutos = await fetch(`${API_BASE_URL}/api/estoque/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                if (!resProdutos.ok) {
                    throw new Error("Erro ao carregar produtos");
                }
                
                const dataProdutos = await resProdutos.json();
                setProdutos(Array.isArray(dataProdutos) ? dataProdutos : []);

                // Carrega logs
                const resLogs = await fetch(`${API_BASE_URL}/api/estoque/verificacoes/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                if (!resLogs.ok) {
                    throw new Error("Erro ao carregar logs");
                }
                
                const dataLogs = await resLogs.json();
                setLogs(Array.isArray(dataLogs) ? dataLogs : []);
                
            } catch (err) {
                console.error("Erro:", err);
                setError(err.message || "Ocorreu um erro ao carregar os dados");
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            carregarDados();
        } else {
            setError("Token de autenticação não encontrado");
        }
    }, [token]);

    // Adicionar produto
    const handleAddProduto = async () => {
        if (!nome || !quantidade || !unidade) {
            setError("Preencha todos os campos obrigatórios!");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/estoque/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ 
                    nome, 
                    quantidade: parseFloat(quantidade), 
                    unidade 
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || "Erro ao adicionar produto");
            }

            const novoProduto = await response.json();
            setProdutos([novoProduto, ...produtos]);
            setNome("");
            setQuantidade("");
            setUnidade("sacas");
        } catch (err) {
            console.error("Erro ao adicionar produto:", err);
            setError(err.message || "Ocorreu um erro ao adicionar o produto");
        } finally {
            setLoading(false);
        }
    };

    // Excluir produto
    const handleDelete = async (id) => {
        if (!window.confirm("Deseja realmente excluir este produto?")) return;

        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/estoque/${id}/`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!response.ok) {
                throw new Error("Erro ao excluir produto");
            }

            setProdutos(produtos.filter((p) => p.id !== id));
        } catch (err) {
            console.error("Erro ao excluir produto:", err);
            setError(err.message || "Ocorreu um erro ao excluir o produto");
        } finally {
            setLoading(false);
        }
    };

    // Editar produto
    const handleEdit = (id) => setEditandoId(id);

    const handleSave = async (id, produtoEditado) => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/estoque/${id}/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(produtoEditado)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || "Erro ao atualizar produto");
            }

            const produtoAtualizado = await response.json();
            setProdutos(produtos.map((p) => (p.id === id ? produtoAtualizado : p)));
            setEditandoId(null);
        } catch (err) {
            console.error("Erro ao atualizar produto:", err);
            setError(err.message || "Ocorreu um erro ao atualizar o produto");
        } finally {
            setLoading(false);
        }
    };

    // Verificar estoque
    const handleVerificarEstoque = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/api/estoque/verificar/`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!response.ok) {
                throw new Error("Erro ao verificar estoque");
            }

            const novoLog = await response.json();
            setLogs([novoLog, ...logs]);
        } catch (err) {
            console.error("Erro ao registrar verificação:", err);
            setError(err.message || "Ocorreu um erro ao verificar o estoque");
        } finally {
            setLoading(false);
        }
    };

    // Paginação
    const indiceInicial = (paginaAtual - 1) * registrosPorPagina;
    const produtosPaginados = produtos.slice(indiceInicial, indiceInicial + registrosPorPagina);
    const totalPaginas = Math.ceil(produtos.length / registrosPorPagina);

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">Controle de Estoque</h1>

                    {error && (
                        <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700">
                            <p>{error}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Formulário de Cadastro */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex items-center mb-6">
                                <div className="bg-blue-500 w-2 h-8 rounded-full mr-3"></div>
                                <h2 className="text-xl font-semibold text-gray-700">Novo Produto</h2>
                            </div>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome*</label>
                                    <input
                                        type="text"
                                        placeholder="Nome do produto"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade*</label>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0"
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        value={quantidade}
                                        onChange={(e) => setQuantidade(e.target.value)}
                                        required
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Unidade*</label>
                                    <select
                                        value={unidade}
                                        onChange={(e) => setUnidade(e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                        required
                                    >
                                        <option value="sacas">Sacas</option>
                                        <option value="litros">Litros</option>
                                        <option value="pacotes">Pacotes</option>
                                        <option value="unidades">Unidades</option>
                                        <option value="quilos">Quilos</option>
                                        <option value="garrafas">Garrafas</option>
                                    </select>
                                </div>
                                
                                <button
                                    onClick={handleAddProduto}
                                    disabled={loading}
                                    className={`w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-300 font-medium mt-2 shadow-md hover:shadow-lg ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {loading ? 'Processando...' : 'Adicionar Produto'}
                                </button>
                            </div>
                        </div>

                        {/* Lista de Produtos */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center">
                                    <div className="bg-green-500 w-2 h-8 rounded-full mr-3"></div>
                                    <h2 className="text-xl font-semibold text-gray-700">Produtos em Estoque</h2>
                                </div>
                                <button
                                    onClick={handleVerificarEstoque}
                                    disabled={loading}
                                    className={`flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-300 text-sm font-medium shadow hover:shadow-md ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Verificar Estoque
                                </button>
                            </div>

                            {loading && produtos.length === 0 ? (
                                <div className="flex justify-center items-center h-40">
                                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                                </div>
                            ) : (
                                <>
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produto</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qtd</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unidade</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {produtosPaginados.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                                                            {loading ? 'Carregando...' : 'Nenhum produto registrado ainda.'}
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    produtosPaginados.map((p) => (
                                                        <tr key={p.id} className="hover:bg-gray-50 transition">
                                                            {editandoId === p.id ? (
                                                                <>
                                                                    <td className="px-4 py-3">
                                                                        <input
                                                                            value={p.nome}
                                                                            onChange={(e) =>
                                                                                setProdutos((prev) =>
                                                                                    prev.map((prod) =>
                                                                                        prod.id === p.id ? { ...prod, nome: e.target.value } : prod
                                                                                    )
                                                                                )
                                                                            }
                                                                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                                        />
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        <input
                                                                            value={p.quantidade}
                                                                            onChange={(e) =>
                                                                                setProdutos((prev) =>
                                                                                    prev.map((prod) =>
                                                                                        prod.id === p.id ? { ...prod, quantidade: e.target.value } : prod
                                                                                    )
                                                                                )
                                                                            }
                                                                            type="number"
                                                                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                                        />
                                                                    </td>
                                                                    <td className="px-4 py-3">
                                                                        <select
                                                                            value={p.unidade}
                                                                            onChange={(e) =>
                                                                                setProdutos((prev) =>
                                                                                    prev.map((prod) =>
                                                                                        prod.id === p.id ? { ...prod, unidade: e.target.value } : prod
                                                                                    )
                                                                                )
                                                                            }
                                                                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                                        >
                                                                            <option value="sacas">Sacas</option>
                                                                            <option value="litros">Litros</option>
                                                                            <option value="pacotes">Pacotes</option>
                                                                            <option value="unidades">Unidades</option>
                                                                            <option value="quilos">Quilos</option>
                                                                            <option value="garrafas">Garrafas</option>
                                                                        </select>
                                                                    </td>
                                                                    <td className="px-4 py-3 space-x-2">
                                                                        <button
                                                                            className="text-green-600 font-medium"
                                                                            onClick={() =>
                                                                                handleSave(p.id, {
                                                                                    nome: p.nome,
                                                                                    quantidade: parseFloat(p.quantidade),
                                                                                    unidade: p.unidade,
                                                                                })
                                                                            }
                                                                            disabled={loading}
                                                                        >
                                                                            Salvar
                                                                        </button>
                                                                    </td>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{p.nome}</td>
                                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{p.quantidade}</td>
                                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{p.unidade}</td>
                                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 space-x-2">
                                                                        <button
                                                                            className="text-blue-600 hover:text-blue-800"
                                                                            onClick={() => handleEdit(p.id)}
                                                                            disabled={loading}
                                                                        >
                                                                            Editar
                                                                        </button>
                                                                        <button
                                                                            className="text-red-600 hover:text-red-800"
                                                                            onClick={() => handleDelete(p.id)}
                                                                            disabled={loading}
                                                                        >
                                                                            Excluir
                                                                        </button>
                                                                    </td>
                                                                </>
                                                            )}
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
                                                    disabled={paginaAtual === 1 || loading}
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
                                                        } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        onClick={() => !loading && setPaginaAtual(index + 1)}
                                                        disabled={loading}
                                                    >
                                                        {index + 1}
                                                    </button>
                                                ))}
                                                
                                                <button
                                                    onClick={() => setPaginaAtual(p => Math.min(totalPaginas, p + 1))}
                                                    disabled={paginaAtual === totalPaginas || loading}
                                                    className="px-3 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    &rarr;
                                                </button>
                                            </nav>
                                        </div>
                                    )}
                                </>
                            )}

                            {/* Logs de Verificação */}
                            <div className="mt-8">
                                <div className="flex items-center mb-4">
                                    <div className="bg-yellow-500 w-2 h-8 rounded-full mr-3"></div>
                                    <h2 className="text-xl font-semibold text-gray-700">Histórico de Verificações</h2>
                                </div>
                                
                                {logs.length === 0 ? (
                                    <p className="text-gray-500 text-center py-4">Nenhuma verificação registrada ainda.</p>
                                ) : (
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <ul className="space-y-2">
                                            {logs.map((log) => (
                                                <li key={log.id} className="flex items-start">
                                                    <span className="flex-shrink-0 text-yellow-500 mr-2">•</span>
                                                    <span className="text-gray-700">
                                                        Estoque verificado em <strong>{new Date(log.data).toLocaleDateString('pt-BR')}</strong>
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Estoque;