"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

export default function DebugPage() {
    const [status, setStatus] = useState<string>("Ready");
    const [error, setError] = useState<string | null>(null);

    const runTest = async () => {
        setStatus("Testing Insert with Instructions...");
        setError(null);
        try {
            const { data, error } = await supabase
                .from('orders')
                .insert([
                    {
                        file_url: "https://example.com/test_range.pdf",
                        file_name: "RANGE_TEST.pdf",
                        color_mode: "bw",
                        print_type: "single",
                        copies: 1,
                        total_pages: 6,
                        total_amount: 12,
                        student_phone: "9998887776",
                        status: 'pending',
                        payment_status: 'unpaid',
                        short_id: "RNG1",
                        // order_number auto-gen
                        instructions: "Pages: 1-5, 8" // Testing this column
                    }
                ])
                .select()
                .single();

            if (error) {
                console.error(error);
                setError(error.message);
                setStatus("Insert Failed");
            } else {
                setStatus("Insert SUCCESS! ID: " + data.id + " | Instructions: " + data.instructions);
            }

        } catch (e: any) {
            setError(e.message);
            setStatus("Exception");
        }
    };

    return (
        <div className="p-10 space-y-4">
            <h1 className="text-xl font-bold">DB Instructions Test</h1>
            <Button onClick={runTest}>test_instructions_column</Button>
            <div className="p-4 border rounded bg-gray-100">
                <p>Status: <strong>{status}</strong></p>
                {error && <p className="text-red-600 mt-2">Error: {error}</p>}
            </div>
        </div>
    );
}
