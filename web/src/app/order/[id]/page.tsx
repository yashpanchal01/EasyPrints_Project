"use client";

import { useEffect, useState, use } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2, CheckCircle, Clock, AlertCircle, IndianRupee, Printer, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import QRCode from "react-qr-code";
import Link from "next/link";

type Order = {
    id: string;
    file_name: string;
    status: string;
    total_amount: number;
    payment_status: string;
    student_phone: string;
    payment_utr?: string;
    short_id?: string; // Random 4-digit code (e.g., A7B2)
    order_number?: number; // Sequential Token (e.g., 042)
};

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [utr, setUtr] = useState("");
    const [verifying, setVerifying] = useState(false);
    const [queuePosition, setQueuePosition] = useState<number | null>(null); // Added queue state

    const fetchOrder = async () => {
        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .eq('id', id)
            .single();

        if (!error && data) {
            setOrder(data);
            fetchQueuePosition(data.created_at); // Fetch queue when order loads
        }
        setLoading(false);
    };

    const fetchQueuePosition = async (createdAt: string) => {
        // Count orders that are 'pending' or 'printing' AND were created BEFORE this one
        const { count, error } = await supabase
            .from('orders')
            .select('*', { count: 'exact', head: true })
            .in('status', ['pending', 'printing'])
            .eq('payment_status', 'paid')
            .lt('created_at', createdAt);

        if (!error) {
            setQueuePosition(count);
        }
    };

    useEffect(() => {
        fetchOrder();

        // Subscribe to changes (e.g., when shopkeeper updates status)
        const subscription = supabase
            .channel(`order-${id}`)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
                // formatting helper if needed 
                if (payload.new) {
                    // Refresh order and queue
                    fetchOrder();
                }
            })
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, [id]);

    const handlePaymentSubmit = async () => {
        if (!utr) return;
        setVerifying(true);

        // Update UTR + Status
        // We update payment_status to 'paid' optimistically? No, let shopkeeper verify.
        // Or maybe we treat "providing UTR" as "paid by student"?
        // Let's set payment_status to 'unpaid' BUT set a new column 'payment_verification_pending'?
        // For MVP simplicity: Just update UTR. Shopkeeper sees UTR and marks as "Printing".

        // Actually, let's update UTR.
        await supabase.from('orders').update({ payment_utr: utr }).eq('id', id);

        setVerifying(false);
        fetchOrder(); // refresh
    };

    if (loading) {
        return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;
    }

    if (!order) {
        return <div className="p-8 text-center">Order not found.</div>;
    }

    // UPI Config
    const shopUpi = process.env.NEXT_PUBLIC_SHOP_UPI || "shop@upi";
    const upiUrl = `upi://pay?pa=${shopUpi}&pn=EasyPrints&am=${order.total_amount}&cu=INR&tn=Order-${order.id.slice(0, 5)}`;
    const isPaid = !!order.payment_utr || order.payment_status === 'paid';

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl mx-auto space-y-6">

                {/* Header */}
                <div className="text-center">
                    <Link href="/dashboard" className="text-blue-600 hover:underline mb-2 inline-block text-sm">
                        Go to Dashboard
                    </Link>

                    {/* Big Token Number */}
                    <div className="mt-4 mb-6">
                        <span className="text-gray-500 text-sm uppercase tracking-wide font-semibold">Your Token Number</span>
                        {isPaid ? (
                            <h1 className="text-6xl font-black text-blue-700 mt-2">
                                #{String(order.order_number || '---').padStart(3, '0')}
                            </h1>
                        ) : (
                            <div className="mt-2 flex flex-col items-center justify-center p-4 bg-gray-100 rounded-lg border border-dashed border-gray-300">
                                <span className="text-gray-400 font-medium text-lg">Pending Payment</span>
                                <span className="text-xs text-gray-400 mt-1">Token generated after payment</span>
                            </div>
                        )}
                    </div>

                    <p className="text-gray-500">Order Ref: {order.short_id || order.id.slice(0, 8).toUpperCase()}</p>
                </div>

                {/* Queue Position */}
                {queuePosition !== null && order.status === 'pending' && (
                    <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-6 text-center">
                            <p className="text-blue-800 font-medium text-lg">
                                Live Queue Status
                            </p>
                            <p className="text-gray-600 mt-1">
                                There are <strong className="text-blue-700 text-xl">{queuePosition}</strong> people ahead of you.
                            </p>
                            <p className="text-xs text-gray-400 mt-2">
                                (Wait time: approx {queuePosition * 2} mins)
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Status Card */}
                <Card className="border-t-4 border-t-blue-600">
                    <CardHeader>
                        <CardTitle className="flex justify-between items-center text-lg">
                            <span>Status</span>
                            {order.status === 'pending' && <Badge variant="secondary">In Queue</Badge>}
                            {order.status === 'printing' && <Badge variant="warning">Printing Now</Badge>}
                            {order.status === 'ready' && <Badge variant="success">Ready for Pickup</Badge>}
                            {order.status === 'completed' && <Badge variant="outline">Completed</Badge>}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {order.status === 'pending' && !isPaid && (
                            <p className="text-sm text-gray-600 flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 text-yellow-600" />
                                Please complete payment to start printing.
                            </p>
                        )}
                        {order.status === 'pending' && isPaid && (
                            <p className="text-sm text-gray-600 flex items-center gap-2">
                                <Clock className="h-4 w-4 text-blue-600" />
                                Payment submitted. Shopkeeper will confirm soon.
                            </p>
                        )}
                        {order.status === 'printing' && (
                            <p className="text-sm text-gray-600 flex items-center gap-2">
                                <Printer className="h-4 w-4 text-blue-600" />
                                Your document is being printed.
                            </p>
                        )}
                        {order.status === 'ready' && (
                            <p className="text-sm text-gray-600 flex items-center gap-2">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                Ready for pickup!
                            </p>
                        )}
                    </CardContent>
                </Card>

                {/* Payment Section (If not paid) */}
                {!isPaid && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <IndianRupee className="h-5 w-5" />
                                Pay ₹{order.total_amount}
                            </CardTitle>
                            <CardDescription>
                                Scan with any UPI App (GPay, PhonePe, Paytm)
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex flex-col items-center gap-4">
                                <div className="bg-white p-4 rounded-lg shadow-sm border w-fit">
                                    <QRCode
                                        value={upiUrl}
                                        size={180}
                                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                                        viewBox={`0 0 256 256`}
                                    />
                                </div>
                                <div className="w-full text-center">
                                    <p className="text-sm text-gray-500 mb-2">- OR -</p>
                                    <a href={upiUrl} className="w-full">
                                        <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                                            Pay via UPI App
                                        </Button>
                                    </a>
                                </div>
                            </div>

                            <div className="pt-4 border-t space-y-3">
                                <Label>After paying, enter UTR / Last 4 Digits to confirm:</Label>
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Ex: 5821"
                                        value={utr}
                                        onChange={(e) => setUtr(e.target.value)}
                                        maxLength={12}
                                    />
                                    <Button onClick={handlePaymentSubmit} disabled={!utr || verifying}>
                                        {verifying ? 'Verifying...' : 'I have Paid'}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Confirmation State */}
                {isPaid && (
                    <Card className="bg-green-50 border-green-200">
                        <CardContent className="pt-6 flex flex-col items-center text-center space-y-2">
                            <CheckCircle className="h-10 w-10 text-green-600" />
                            <h3 className="font-semibold text-lg text-green-800">Payment Submitted</h3>
                            <p className="text-sm text-green-700">
                                UTR: <span className="font-mono font-bold">{order.payment_utr}</span>
                            </p>
                            <p className="text-xs text-green-600 max-w-xs">
                                Please wait on this page or check the dashboard. The status will update automatically once the shopkeeper accepts it.
                            </p>
                        </CardContent>
                    </Card>
                )}

            </div>
        </div>
    );
}
