"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, Loader2, IndianRupee } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getPdfPageCount } from "@/lib/pdf-utils";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";

export default function NewOrder() {
    const router = useRouter();
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [isParsing, setIsParsing] = useState(false);

    // Config State
    const [colorMode, setColorMode] = useState<"bw" | "color">("bw");
    const [printType, setPrintType] = useState<"single" | "double">("single");
    const [copies, setCopies] = useState(1);

    // Page Selection State
    const [pageSelection, setPageSelection] = useState<"all" | "custom">("all");
    const [customRange, setCustomRange] = useState("");
    const [totalPages, setTotalPages] = useState(1);

    // Calculate pages from range string (e.g. "1-5, 8")
    const calculatePagesFromRange = (range: string) => {
        if (!range) return 0;
        try {
            const parts = range.split(',').map(p => p.trim());
            let count = 0;
            for (const part of parts) {
                if (part.includes('-')) {
                    const [start, end] = part.split('-').map(Number);
                    if (start && end && end >= start) {
                        count += (end - start + 1);
                    }
                } else {
                    if (!isNaN(Number(part))) count++;
                }
            }
            return count > 0 ? count : 1;
        } catch (e) {
            return 1;
        }
    };

    // Update total pages when range changes
    const handleRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setCustomRange(val);
        const count = calculatePagesFromRange(val);
        setTotalPages(count);
    };

    const [phone, setPhone] = useState("");

    const pricePerPage = colorMode === "bw" ? 2 : 10;
    const totalAmount = pricePerPage * totalPages * copies;

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);

            // Auto-detect PDF pages
            if (selectedFile.type === 'application/pdf') {
                setIsParsing(true);
                const count = await getPdfPageCount(selectedFile);
                if (count > 0) {
                    setTotalPages(count);
                    // Optional: You could use a toast here if available, 
                    // otherwise the input updating is feedback enough.
                }
                setIsParsing(false);
            } else {
                // Default to 1 for images/others
                setTotalPages(1);
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !phone) return;

        setLoading(true);
        try {
            // 1. Upload File
            const fileExt = file.name.split('.').pop();
            const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
            const { error: uploadError } = await supabase.storage
                .from('prints')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            // 2. Create Order
            const fileUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/prints/${fileName}`;

            const instructions = pageSelection === 'all'
                ? "All Pages"
                : `Pages: ${customRange}`;

            const { data: orderData, error: dbError } = await supabase
                .from('orders')
                .insert([
                    {
                        file_url: fileUrl,
                        file_name: file.name,
                        color_mode: colorMode,
                        print_type: printType,
                        copies: copies,
                        total_pages: totalPages,
                        total_amount: totalAmount,
                        student_phone: phone,
                        payment_status: 'unpaid',
                        short_id: Math.random().toString(36).substring(2, 6).toUpperCase(),
                        // order_number removed to allow DB default to trigger
                        instructions: instructions // Save the range here
                    }
                ])
                .select()
                .single();

            if (dbError) throw dbError;

            // 3. Redirect to Payment Page
            router.push(`/order/${orderData.id}`);

        } catch (error) {
            console.error('Error placing order:', error);
            alert('Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl mx-auto">
                <div className="mb-8 text-center">
                    <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block text-sm">
                        &larr; Back to Home
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900">New Print Order</h1>
                    <p className="text-gray-600 mt-2">Upload your file, configure options, and proceed to payment.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardContent className="space-y-6 pt-6">

                            {/* File Upload */}
                            <div className="space-y-2">
                                <Label htmlFor="file">Upload Document</Label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:bg-gray-50 transition-colors text-center cursor-pointer relative">
                                    <Input
                                        id="file"
                                        type="file"
                                        accept=".pdf,.doc,.docx,.jpg,.png"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        onChange={handleFileChange}
                                        required
                                    />
                                    <div className="flex flex-col items-center gap-2 pointer-events-none">
                                        {file ? (
                                            <>
                                                <FileText className="h-8 w-8 text-blue-600" />
                                                <span className="font-medium text-gray-900">{file.name}</span>
                                                <span className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                                            </>
                                        ) : (
                                            <>
                                                <Upload className="h-8 w-8 text-gray-400" />
                                                <span className="text-sm text-gray-600">Click to upload PDF, Word or Image</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Page Selection UI */}
                            <div className="space-y-3 bg-gray-50 p-4 rounded-lg border">
                                <Label>What pages to print?</Label>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPageSelection("all");
                                            setTotalPages(1); // Reset to something simple or keep manual
                                        }}
                                        className={`py-2 px-3 rounded-md border text-center transition-all ${pageSelection === "all" ? "border-blue-600 bg-white text-blue-700 font-medium ring-1 ring-blue-600" : "border-gray-200 hover:bg-gray-100"}`}
                                    >
                                        All Pages
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPageSelection("custom")}
                                        className={`py-2 px-3 rounded-md border text-center transition-all ${pageSelection === "custom" ? "border-blue-600 bg-white text-blue-700 font-medium ring-1 ring-blue-600" : "border-gray-200 hover:bg-gray-100"}`}
                                    >
                                        Custom Range
                                    </button>
                                </div>

                                {/* Dynamic Input based on selection */}
                                {pageSelection === "all" ? (
                                    <div className="space-y-2 mt-2">
                                        <Label htmlFor="pages" className="text-xs text-gray-500">
                                            {isParsing ? "Scanning file..." : "Total pages (Enter Manually or Auto-detected)"}
                                        </Label>
                                        <Input
                                            id="pages"
                                            type="number"
                                            min={1}
                                            value={totalPages}
                                            onChange={(e) => setTotalPages(parseInt(e.target.value) || 1)}
                                            placeholder="Ex: 15"
                                            disabled={isParsing}
                                        />
                                    </div>
                                ) : (
                                    <div className="space-y-2 mt-2">
                                        <Label htmlFor="customRange" className="text-xs text-gray-500">Enter page numbers (e.g. 1-5, 8, 11-13)</Label>
                                        <Input
                                            id="customRange"
                                            type="text"
                                            value={customRange}
                                            onChange={handleRangeChange}
                                            placeholder="Ex: 1-5, 10"
                                            required={pageSelection === 'custom'}
                                        />
                                        <p className="text-xs font-medium text-blue-600 text-right">
                                            Calculated Count: {totalPages} pages
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {/* Color Mode */}
                                <div className="space-y-2">
                                    <Label>Color Mode</Label>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <button
                                            type="button"
                                            onClick={() => setColorMode("bw")}
                                            className={`py-2 px-3 rounded-md border text-center transition-all ${colorMode === "bw" ? "border-blue-600 bg-blue-50 text-blue-700 font-medium" : "border-gray-200 hover:bg-gray-50"}`}
                                        >
                                            B&W (₹2)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setColorMode("color")}
                                            className={`py-2 px-3 rounded-md border text-center transition-all ${colorMode === "color" ? "border-blue-600 bg-blue-50 text-blue-700 font-medium" : "border-gray-200 hover:bg-gray-50"}`}
                                        >
                                            Color (₹10)
                                        </button>
                                    </div>
                                </div>

                                {/* Print Type */}
                                <div className="space-y-2">
                                    <Label>Sides</Label>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <button
                                            type="button"
                                            onClick={() => setPrintType("single")}
                                            className={`py-2 px-3 rounded-md border text-center transition-all ${printType === "single" ? "border-blue-600 bg-blue-50 text-blue-700 font-medium" : "border-gray-200 hover:bg-gray-50"}`}
                                        >
                                            Single
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPrintType("double")}
                                            className={`py-2 px-3 rounded-md border text-center transition-all ${printType === "double" ? "border-blue-600 bg-blue-50 text-blue-700 font-medium" : "border-gray-200 hover:bg-gray-50"}`}
                                        >
                                            Double
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Copies */}
                            <div className="space-y-2">
                                <Label htmlFor="copies">Number of Copies</Label>
                                <div className="flex items-center gap-3">
                                    <Button type="button" variant="outline" size="icon" onClick={() => setCopies(Math.max(1, copies - 1))}>-</Button>
                                    <span className="font-medium w-8 text-center">{copies}</span>
                                    <Button type="button" variant="outline" size="icon" onClick={() => setCopies(copies + 1)}>+</Button>
                                </div>
                            </div>

                            <div className="pt-4 border-t">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Your WhatsApp Number</Label>
                                    <Input
                                        id="phone"
                                        placeholder="9876543210"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                        </CardContent>
                        <CardFooter className="flex flex-col gap-4">
                            <div className="w-full bg-gray-900 text-white p-4 rounded-lg flex items-center justify-between">
                                <span className="font-medium">Total Estimate</span>
                                <div className="flex items-center text-xl font-bold">
                                    <IndianRupee className="h-5 w-5" />
                                    {totalAmount}
                                </div>
                            </div>

                            <Button type="submit" className="w-full h-12 text-lg" disabled={loading}>
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...
                                    </>
                                ) : (
                                    "Place Order & Pay"
                                )}
                            </Button>
                        </CardFooter>
                    </Card>
                </form>
            </div>
        </div>
    );
}
