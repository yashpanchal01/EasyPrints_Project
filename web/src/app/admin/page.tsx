"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, Printer, CheckCircle, Clock, FileText, Smartphone, RefreshCw, ShieldCheck, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Order = {
    id: string;
    created_at: string;
    file_url: string;
    file_name: string;
    color_mode: string;
    print_type: string;
    copies: number;
    total_amount: number;
    status: string;
    student_phone: string;
    payment_utr: string | null;
    payment_status: string;
    short_id: string;
    order_number?: number; // Added order_number
    instructions?: string;
};

type Tab = 'verify' | 'print' | 'done';

export default function AdminDashboard() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('verify');

    const fetchOrders = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching orders:", error);
        } else {
            setOrders(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchOrders();

        // Realtime subscription
        const subscription = supabase
            .channel('orders-admin')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
                fetchOrders();
            })
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const updateOrder = async (id: string, updates: Partial<Order>) => {
        // Optimistic UI
        setOrders(orders.map(o => o.id === id ? { ...o, ...updates } : o));

        const { error } = await supabase
            .from('orders')
            .update(updates)
            .eq('id', id);

        if (error) {
            console.error("Error updating order:", error);
            fetchOrders(); // Revert
        }
    };

    // Filtered lists for tabs
    const pendingVerification = orders.filter(o => o.payment_utr && o.payment_status === 'unpaid');
    const toPrint = orders.filter(o => o.payment_status === 'paid' && o.status !== 'completed' && o.status !== 'ready');
    const readyOrDone = orders.filter(o => o.status === 'ready' || o.status === 'completed');

    const renderOrderCard = (order: Order, actions: React.ReactNode) => (
        <Card key={order.id} className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            {/* Big Token Number for Admin */}
                            <span className="bg-blue-600 text-white font-black text-xl px-2 py-0.5 rounded">
                                #{String(order.order_number || '---').padStart(3, '0')}
                            </span>
                        </div>
                        <CardTitle className="text-base font-semibold truncate max-w-[200px]" title={order.file_name}>
                            {order.file_name}
                        </CardTitle>
                        <p className="text-xs text-gray-500 font-mono mt-1">
                            {new Date(order.created_at).toLocaleString()}
                        </p>
                    </div>
                    <Badge variant="outline">₹{order.total_amount}</Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2 bg-gray-50 p-2 rounded text-xs">
                    <div><span className="text-gray-500">Color:</span> {order.color_mode === 'bw' ? 'B&W' : 'Color'}</div>
                    <div><span className="text-gray-500">Sides:</span> {order.print_type}</div>
                    <div><span className="text-gray-500">Copies:</span> {order.copies}</div>
                    <div><span className="text-gray-500">Phone:</span> {order.student_phone}</div>
                </div>
                {order.payment_utr && (
                    <div className="bg-yellow-50 p-2 rounded text-xs border border-yellow-200">
                        <span className="font-medium text-yellow-800">UTR: </span>
                        <span className="font-mono">{order.payment_utr}</span>
                    </div>
                )}
                {order.instructions && (
                    <div className="bg-blue-50 p-2 rounded text-xs text-gray-800 border border-blue-200">
                        <strong>Note:</strong> {order.instructions}
                    </div>
                )}
                <a
                    href={order.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1 text-sm font-medium"
                >
                    <FileText className="h-4 w-4" /> View File
                </a>
            </CardContent>
            <CardFooter className="pt-2 border-t bg-gray-50/50">
                {actions}
            </CardFooter>
        </Card>
    );

    return (
        <div className="min-h-screen bg-gray-100">
            <header className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Printer className="h-6 w-6 text-blue-600" />
                        <h1 className="text-xl font-bold text-gray-900">Shopkeeper Dashboard</h1>
                    </div>
                    <Button variant="ghost" size="sm" onClick={fetchOrders} disabled={loading}>
                        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </header>

            {/* Tabs */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
                <div className="flex gap-2 border-b pb-2">
                    <button
                        onClick={() => setActiveTab('verify')}
                        className={`px-4 py-2 rounded-t-md font-medium text-sm flex items-center gap-2 ${activeTab === 'verify' ? 'bg-yellow-100 text-yellow-800 border-b-2 border-yellow-500' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <ShieldCheck className="h-4 w-4" />
                        Verify Payment ({pendingVerification.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('print')}
                        className={`px-4 py-2 rounded-t-md font-medium text-sm flex items-center gap-2 ${activeTab === 'print' ? 'bg-blue-100 text-blue-800 border-b-2 border-blue-500' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <Printer className="h-4 w-4" />
                        To Print ({toPrint.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('done')}
                        className={`px-4 py-2 rounded-t-md font-medium text-sm flex items-center gap-2 ${activeTab === 'done' ? 'bg-green-100 text-green-800 border-b-2 border-green-500' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        <Package className="h-4 w-4" />
                        History ({readyOrDone.length})
                    </button>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

                {/* Tab: Verify Payment */}
                {activeTab === 'verify' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {pendingVerification.length === 0 ? (
                            <div className="col-span-full text-center py-12 text-gray-500">
                                <ShieldCheck className="h-10 w-10 mx-auto text-gray-300 mb-2" />
                                No orders awaiting payment verification.
                            </div>
                        ) : (
                            pendingVerification.map(order =>
                                renderOrderCard(order, (
                                    <Button
                                        className="w-full bg-green-600 hover:bg-green-700"
                                        onClick={() => updateOrder(order.id, { payment_status: 'paid', status: 'printing' })}
                                    >
                                        <CheckCircle className="h-4 w-4 mr-2" /> Payment Received - Start Printing
                                    </Button>
                                ))
                            )
                        )}
                    </div>
                )}

                {/* Tab: To Print */}
                {activeTab === 'print' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {toPrint.length === 0 ? (
                            <div className="col-span-full text-center py-12 text-gray-500">
                                <Printer className="h-10 w-10 mx-auto text-gray-300 mb-2" />
                                No orders in printing queue. Verify payments first.
                            </div>
                        ) : (
                            toPrint.map(order =>
                                renderOrderCard(order, (
                                    <Button
                                        className="w-full bg-blue-600 hover:bg-blue-700"
                                        onClick={() => updateOrder(order.id, { status: 'ready' })}
                                    >
                                        <CheckCircle className="h-4 w-4 mr-2" /> Mark Ready for Pickup
                                    </Button>
                                ))
                            )
                        )}
                    </div>
                )}

                {/* Tab: History */}
                {activeTab === 'done' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {readyOrDone.length === 0 ? (
                            <div className="col-span-full text-center py-12 text-gray-500">
                                <Package className="h-10 w-10 mx-auto text-gray-300 mb-2" />
                                No completed orders yet.
                            </div>
                        ) : (
                            readyOrDone.map(order =>
                                renderOrderCard(order, (
                                    order.status === 'ready' ? (
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => updateOrder(order.id, { status: 'completed' })}
                                        >
                                            Mark Completed (Handed Over)
                                        </Button>
                                    ) : (
                                        <span className="text-xs text-gray-400 w-full text-center py-2">Archived</span>
                                    )
                                ))
                            )
                        )}
                    </div>
                )}

            </main>
        </div>
    );
}
