"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Search, Package, Clock, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

type Order = {
    id: string;
    created_at: string;
    file_name: string;
    status: string;
    total_amount: number;
    payment_status: string;
};

function DashboardContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const phoneParam = searchParams.get("phone") || "";

    const [phone, setPhone] = useState(phoneParam);
    const [orders, setOrders] = useState<Order[]>([]);
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);

    const fetchOrders = async (phoneNumber: string) => {
        if (!phoneNumber) return;
        setLoading(true);
        setSearched(true);

        // Update URL without reload
        router.replace(`/dashboard?phone=${phoneNumber}`);

        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('student_phone', phoneNumber)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching orders:", error);
        } else {
            setOrders(data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (phoneParam) {
            fetchOrders(phoneParam);
        }
    }, []);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending': return <Badge variant="secondary">Pending</Badge>;
            case 'printing': return <Badge variant="warning">Printing</Badge>;
            case 'ready': return <Badge variant="success">Ready to Pickup</Badge>;
            case 'completed': return <Badge variant="outline">Completed</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <Link href="/" className="text-blue-600 hover:underline mb-2 inline-block text-sm">
                        &larr; Back to Home
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">Track Your Orders</h1>
                    <p className="text-gray-600">Enter your phone number to see live status</p>
                </div>

                {/* Search Box */}
                <Card>
                    <CardContent className="pt-6">
                        <form onSubmit={(e) => { e.preventDefault(); fetchOrders(phone); }} className="flex gap-2">
                            <Input
                                placeholder="Enter your mobile number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                type="tel"
                            />
                            <Button type="submit" disabled={loading}>
                                <Search className="h-4 w-4 mr-2" />
                                {loading ? 'Searching...' : 'Track'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Results */}
                {searched && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-900">Your Orders ({orders.length})</h2>

                        {orders.length === 0 ? (
                            <div className="text-center py-12 bg-white rounded-lg border border-dashed">
                                <Package className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                                <p className="text-gray-500">No orders found for this number.</p>
                                <Link href="/new-order" className="text-blue-600 hover:underline mt-2 inline-block">
                                    Place a new order
                                </Link>
                            </div>
                        ) : (
                            orders.map((order) => (
                                <Card key={order.id} className="overflow-hidden">
                                    <div className="flex items-center justify-between p-4 bg-white">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-gray-900">{order.file_name}</span>
                                            </div>
                                            <p className="text-xs text-gray-500">{new Date(order.created_at).toLocaleString()}</p>
                                        </div>
                                        <div className="text-right space-y-1">
                                            {getStatusBadge(order.status)}
                                            <p className="text-xs font-medium">₹{order.total_amount}</p>
                                        </div>
                                    </div>

                                    {/* Status Tracking Steps */}
                                    <div className="bg-gray-50 px-4 py-3 border-t flex items-center gap-2 text-xs text-gray-600">
                                        {order.status === 'ready' ? (
                                            <span className="flex items-center gap-1 text-green-700 font-medium animate-pulse">
                                                <CheckCircle className="h-4 w-4" /> Your print is ready! Visit the shop.
                                            </span>
                                        ) : order.status === 'printing' ? (
                                            <span className="flex items-center gap-1 text-blue-700 font-medium">
                                                <Loader2 className="h-4 w-4 animate-spin" /> Printing in progress...
                                            </span>
                                        ) : order.status === 'completed' ? (
                                            <span className="flex items-center gap-1 text-gray-500">
                                                Picked up.
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-4 w-4" /> Waiting for shopkeeper confirmation.
                                            </span>
                                        )}
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

// Wrap in Suspense for useSearchParams
export default function Dashboard() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <DashboardContent />
        </Suspense>
    );
}
