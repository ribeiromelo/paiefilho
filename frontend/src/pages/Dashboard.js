import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import API_BASE_URL from "../config";
import { FiAlertTriangle, FiDollarSign, FiCreditCard, FiShoppingCart, FiTrendingUp, FiTrendingDown, FiBox } from "react-icons/fi";

const Dashboard = () => {
    const [totalDespesas, setTotalDespesas] = useState(0);
    const [creditoPendente, setCreditoPendente] = useState(0);
    const [ultimasCompras, setUltimasCompras] = useState([]);
    const [ultimasFeiras, setUltimasFeiras] = useState([]);
    const [estoqueResumo, setEstoqueResumo] = useState([]);
    const [alertasDebitos, setAlertasDebitos] = useState([]);
    const [gastosMensais, setGastosMensais] = useState([]);
    const [faturamentoFeiras, setFaturamentoFeiras] = useState([]);
    const [comprasMensais, setComprasMensais] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        setLoading(true);

        const fetchWithAuth = (endpoint) =>
            fetch(`${API_BASE_URL}${endpoint}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }).then((res) => res.json());

        const fetchData = async () => {
            try {
                // Financeiro
                const financeiroData = await fetchWithAuth("/api/financeiro/");
                if (Array.isArray(financeiroData)) {
                    const total = financeiroData.reduce((sum, item) => sum + parseFloat(item.valor), 0);
                    setTotalDespesas(total);
                    setGastosMensais(financeiroData.map((item) => ({
                        data: item.data,
                        valor: parseFloat(item.valor),
                    })));
                }

                // Crédito
                const creditoData = await fetchWithAuth("/api/credito/");
                if (Array.isArray(creditoData)) {
                    const totalCredito = creditoData
                        .filter((credito) => credito.status === "por pagar")
                        .reduce((sum, item) => sum + parseFloat(item.valor), 0);
                    setCreditoPendente(totalCredito);
                }

                // Feiras
                const feirasData = await fetchWithAuth("/api/feiras/");
                if (Array.isArray(feirasData)) {
                    setFaturamentoFeiras(feirasData.map((item) => ({
                        data: item.data,
                        valor: parseFloat(item.valor_faturado),
                    })));
                    setUltimasFeiras(feirasData.slice(-3));
                }

                // Compras
                const comprasData = await fetchWithAuth("/api/compras/");
                if (Array.isArray(comprasData)) {
                    setComprasMensais(comprasData.map((item) => ({
                        data: item.data,
                        valor: parseFloat(item.valor),
                    })));
                    setUltimasCompras(comprasData.slice(-3));

                    const hoje = new Date();
                    const proximosDebitos = comprasData
                        .filter((compra) => 
                            new Date(compra.data_pagamento) >= hoje && 
                            compra.status === "pendente" // Filtro adicionado aqui
                        )
                        .sort((a, b) => new Date(a.data_pagamento) - new Date(b.data_pagamento))
                        .slice(0, 3);
                    setAlertasDebitos(proximosDebitos);
                }

                // Estoque
                const estoqueData = await fetchWithAuth("/api/estoque/");
                if (Array.isArray(estoqueData)) {
                    setEstoqueResumo(estoqueData.slice(0, 3));
                }
            } catch (err) {
                console.error("Erro ao carregar dados:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Formatar data para exibição
    const formatDate = (dateString) => {
        const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
        return new Date(dateString).toLocaleDateString('pt-BR', options);
    };

    return (
        <Layout>
            <div className="min-h-screen bg-gray-50 p-6">
                <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-8">
  <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
  <a
    href="/nota-avulsa"
    target="_self"
    rel="noopener noreferrer"
    className="inline-flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium shadow hover:shadow-md"
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-3-3v6m-7 4h14a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v14z" />
    </svg>
    Emitir Nota de Cliente
  </a>
</div>

                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : (
                        <>
                            {/* Alertas de Débitos */}
                            {alertasDebitos.length > 0 && (
                                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg shadow-md mb-8">
                                    <div className="flex items-center">
                                        <FiAlertTriangle className="text-red-500 text-2xl mr-3" />
                                        <h2 className="text-xl font-semibold text-red-800">Débitos Próximos</h2>
                                    </div>
                                    <div className="mt-3 space-y-2">
                                        {alertasDebitos.map((debito) => (
                                            <div key={debito.id} className="bg-white p-3 rounded-md shadow-sm border border-red-100 flex justify-between items-center">
                                                <div>
                                                    <span className="font-medium text-gray-700">{debito.fornecedor}</span>
                                                    <span className="text-gray-500 text-sm block">Vencimento: {formatDate(debito.data_pagamento)}</span>
                                                </div>
                                                <span className="font-bold text-red-600">R$ {parseFloat(debito.valor).toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Cards de Resumo */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                {/* Card Despesas */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-4">
                                        <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
                                            <FiTrendingDown size={20} />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-700">Total Despesas</h2>
                                            <p className="text-2xl font-bold text-gray-900">R$ {totalDespesas.toFixed(2)}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Crédito Pendente */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-4">
                                        <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                                            <FiCreditCard size={20} />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-700">Crédito Pendente</h2>
                                            <p className="text-2xl font-bold text-gray-900">R$ {creditoPendente.toFixed(2)}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Últimas Compras */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-4">
                                        <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                                            <FiShoppingCart size={20} />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-700">Últimas Compras</h2>
                                            <p className="text-2xl font-bold text-gray-900">{ultimasCompras.length}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Card Últimas Feiras */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-4">
                                        <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                                            <FiDollarSign size={20} />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-700">Últimas Feiras</h2>
                                            <p className="text-2xl font-bold text-gray-900">{ultimasFeiras.length}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Seção de Gráficos */}
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">Análises Financeiras</h2>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                                {/* Gráfico Compras Mensais */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="bg-green-500 w-2 h-8 rounded-full mr-3"></div>
                                        <h2 className="text-xl font-semibold text-gray-700">Compras por Mês</h2>
                                    </div>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={comprasMensais}>
                                                <Line 
                                                    type="monotone" 
                                                    dataKey="valor" 
                                                    stroke="#10B981" 
                                                    strokeWidth={2} 
                                                    dot={{ r: 4 }}
                                                    activeDot={{ r: 6 }} 
                                                />
                                                <CartesianGrid stroke="#E5E7EB" vertical={false} />
                                                <XAxis 
                                                    dataKey="data" 
                                                    tick={{ fill: '#6B7280' }}
                                                    tickMargin={10}
                                                />
                                                <YAxis 
                                                    tick={{ fill: '#6B7280' }}
                                                    tickFormatter={(value) => `R$ ${value}`}
                                                />
                                                <Tooltip 
                                                    contentStyle={{
                                                        backgroundColor: '#FFFFFF',
                                                        border: '1px solid #E5E7EB',
                                                        borderRadius: '0.5rem',
                                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                                    }}
                                                    formatter={(value) => [`R$ ${value}`, 'Valor']}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Gráfico Gastos Mensais */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="bg-red-500 w-2 h-8 rounded-full mr-3"></div>
                                        <h2 className="text-xl font-semibold text-gray-700">Gastos por Mês</h2>
                                    </div>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={gastosMensais}>
                                                <Line 
                                                    type="monotone" 
                                                    dataKey="valor" 
                                                    stroke="#EF4444" 
                                                    strokeWidth={2} 
                                                    dot={{ r: 4 }}
                                                    activeDot={{ r: 6 }} 
                                                />
                                                <CartesianGrid stroke="#E5E7EB" vertical={false} />
                                                <XAxis 
                                                    dataKey="data" 
                                                    tick={{ fill: '#6B7280' }}
                                                    tickMargin={10}
                                                />
                                                <YAxis 
                                                    tick={{ fill: '#6B7280' }}
                                                    tickFormatter={(value) => `R$ ${value}`}
                                                />
                                                <Tooltip 
                                                    contentStyle={{
                                                        backgroundColor: '#FFFFFF',
                                                        border: '1px solid #E5E7EB',
                                                        borderRadius: '0.5rem',
                                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                                    }}
                                                    formatter={(value) => [`R$ ${value}`, 'Valor']}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Gráfico Faturamento Feiras */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="bg-blue-500 w-2 h-8 rounded-full mr-3"></div>
                                        <h2 className="text-xl font-semibold text-gray-700">Faturamento das Feiras</h2>
                                    </div>
                                    <div className="h-80">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={faturamentoFeiras}>
                                                <Line 
                                                    type="monotone" 
                                                    dataKey="valor" 
                                                    stroke="#3B82F6" 
                                                    strokeWidth={2} 
                                                    dot={{ r: 4 }}
                                                    activeDot={{ r: 6 }} 
                                                />
                                                <CartesianGrid stroke="#E5E7EB" vertical={false} />
                                                <XAxis 
                                                    dataKey="data" 
                                                    tick={{ fill: '#6B7280' }}
                                                    tickMargin={10}
                                                />
                                                <YAxis 
                                                    tick={{ fill: '#6B7280' }}
                                                    tickFormatter={(value) => `R$ ${value}`}
                                                />
                                                <Tooltip 
                                                    contentStyle={{
                                                        backgroundColor: '#FFFFFF',
                                                        border: '1px solid #E5E7EB',
                                                        borderRadius: '0.5rem',
                                                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                                    }}
                                                    formatter={(value) => [`R$ ${value}`, 'Valor']}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Lista de Estoque */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="bg-purple-500 w-2 h-8 rounded-full mr-3"></div>
                                        <h2 className="text-xl font-semibold text-gray-700">Resumo de Estoque</h2>
                                    </div>
                                    <div className="space-y-4">
                                        {estoqueResumo.length > 0 ? (
                                            estoqueResumo.map((item) => (
                                                <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                                    <div>
                                                        <h3 className="font-medium text-gray-800">{item.nome}</h3>
                                                        <p className="text-sm text-gray-500">Quantidade: {item.quantidade}</p>
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                        item.quantidade < 10 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                                                    }`}>
                                                        {item.quantidade < 10 ? 'Baixo Estoque' : 'Disponível'}
                                                    </span>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-gray-500 text-center py-4">Nenhum item em estoque</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Últimos Registros */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                                {/* Últimas Compras */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="bg-green-500 w-2 h-8 rounded-full mr-3"></div>
                                        <h2 className="text-xl font-semibold text-gray-700">Últimas Compras</h2>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fornecedor</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Valor</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {ultimasCompras.length > 0 ? (
                                                    ultimasCompras.map((compra) => (
                                                        <tr key={compra.id} className="hover:bg-gray-50 transition">
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{compra.fornecedor}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">{formatDate(compra.data)}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-red-600 font-medium">
                                                                R$ {parseFloat(compra.valor).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="3" className="px-4 py-6 text-center text-gray-500">
                                                            Nenhuma compra registrada
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                {/* Últimas Feiras */}
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <div className="flex items-center mb-6">
                                        <div className="bg-blue-500 w-2 h-8 rounded-full mr-3"></div>
                                        <h2 className="text-xl font-semibold text-gray-700">Últimas Feiras</h2>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Faturamento</th>
                                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fiado</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {ultimasFeiras.length > 0 ? (
                                                    ultimasFeiras.map((feira) => (
                                                        <tr key={feira.id} className="hover:bg-gray-50 transition">
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{formatDate(feira.data)}</td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-green-600 font-medium">
                                                                R$ {parseFloat(feira.valor_faturado).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                                                            </td>
                                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-red-600 font-medium">
                                                                R$ {parseFloat(feira.valor_fiado).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="3" className="px-4 py-6 text-center text-gray-500">
                                                            Nenhuma feira registrada
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;