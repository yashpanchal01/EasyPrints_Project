import Link from "next/link";
import { ArrowRight, Printer, Clock, Smartphone } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="px-6 py-4 flex items-center justify-between border-b">
        <div className="font-bold text-xl flex items-center gap-2">
          <Printer className="h-6 w-6 text-blue-600" />
          <span>EasyPrints</span>
        </div>
        <div className="text-sm font-medium text-gray-600 hover:text-gray-900 cursor-pointer">
          Shopkeeper Login
        </div>
      </header>

      <main className="flex-1">
        <section className="py-20 px-6 text-center space-y-6 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900">
            Skip the Queue, <br />
            <span className="text-blue-600">Print Online.</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload your files, pay via UPI, and pick up your prints without waiting.
            The smartest way to handle your printing needs on campus.
          </p>
          <div className="pt-4 flex items-center justify-center gap-4">
            <Link href="/new-order" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 transition-all">
              Print Now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="bg-gray-50 py-16 px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-xl shadow-sm space-y-3">
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                <Smartphone className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-lg">Upload from Anywhere</h3>
              <p className="text-gray-600">No need to stand at the shop. Upload PDF, DOCX, or Images from your phone or laptop.</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm space-y-3">
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-lg">Save Time</h3>
              <p className="text-gray-600">Get a real-time estimate and pay instantly. We'll notify you when it's ready.</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm space-y-3">
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
                <ArrowRight className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-lg">Easy Pickup</h3>
              <p className="text-gray-600">Just show your Order ID and take your prints. No confusion, no waiting.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-6 border-t text-center text-gray-500 text-sm">
        © 2024 EasyPrints. Built for Campus Efficiency.
      </footer>
    </div>
  );
}
