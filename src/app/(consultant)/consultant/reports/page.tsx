"use client";

import React, { useEffect, useState } from "react";
import { Plus, FileText, Download, Eye, Calendar, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Report {
    _id: string;
    consultation: {
        _id: string;
        bookingType: string;
        status: string;
    };
    user: {
        _id: string;
        name: string;
        image: string;
        avatar: string | null;
    };
    duration: number;
    pdfUrl: string;
    createdAt: string;
}

export default function ReportsListPage() {
    const router = useRouter();
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchReports = async () => {
        try {
            setLoading(true);
            const response = await api.get("/report");
            if (response.data.success) {
                setReports(response.data.data);
            }
        } catch (error: any) {
            console.error("Error fetching reports:", error);
            toast.error("Failed to load reports.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    return (
        <div className="flex flex-col min-h-screen bg-slate-50/50 p-6 md:p-8 lg:p-10 space-y-8 animate-in fade-in duration-500">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Consultation Reports</h1>
                    <p className="text-slate-500 mt-1">View past consultation summaries and generated PDFs.</p>
                </div>
                <Button 
                    onClick={() => router.push('/consultant/reports/create')}
                    className="h-12 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200 transition-all font-semibold"
                >
                    <Plus className="mr-2 h-4 w-4" />
                    Create New Report
                </Button>
            </div>

            {/* Reports List */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[1, 2, 3].map((skeleton) => (
                        <Card key={skeleton} className="border-none shadow-sm rounded-2xl animate-pulse bg-white/60 min-h-[200px]" />
                    ))}
                </div>
            ) : reports.length === 0 ? (
                <Card className="border-none shadow-sm rounded-2xl bg-white flex flex-col items-center justify-center p-12 text-center min-h-[400px]">
                    <div className="h-20 w-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6">
                        <FileText className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">No Reports Found</h3>
                    <p className="text-slate-500 max-w-sm mx-auto mb-8">
                        You haven't generated any consultation reports yet. Create one after completing a session.
                    </p>
                    <Button 
                        onClick={() => router.push('/consultant/reports/create')}
                        variant="outline"
                        className="rounded-xl h-11 border-blue-200 text-blue-600 hover:bg-blue-50"
                    >
                        <Plus className="mr-2 h-4 w-4" /> Create First Report
                    </Button>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {reports.map((report) => (
                        <Card 
                            key={report._id} 
                            className="border-none shadow-sm rounded-[1.5rem] overflow-hidden bg-white hover:shadow-md transition-shadow group cursor-pointer"
                            onClick={() => router.push(`/consultant/reports/${report._id}`)}
                        >
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10 border border-slate-100">
                                            <AvatarImage src={report.user.image} alt={report.user.name} />
                                            <AvatarFallback className="bg-blue-50 text-blue-600 font-bold">
                                                {report.user.name.charAt(0)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">{report.user.name}</p>
                                            <p className="text-xs text-slate-500">Client</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-semibold uppercase tracking-wider">
                                        {report.consultation.bookingType}
                                    </div>
                                </div>
                                
                                <div className="space-y-3 mb-6">
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <Calendar className="h-4 w-4 text-slate-400" />
                                        <span>{format(new Date(report.createdAt), 'MMM dd, yyyy - hh:mm a')}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <Clock className="h-4 w-4 text-slate-400" />
                                        <span>{report.duration} mins session</span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                                    <Button 
                                        variant="outline" 
                                        size="sm"
                                        className="flex-1 rounded-xl bg-slate-50 hover:bg-slate-100 border-none text-slate-700 h-10"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            router.push(`/consultant/reports/${report._id}`);
                                        }}
                                    >
                                        <Eye className="h-4 w-4 mr-2" /> View Details
                                    </Button>
                                    {report.pdfUrl && (
                                        <Button 
                                            variant="secondary" 
                                            size="sm"
                                            className="rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 h-10 px-4"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const baseUrl = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/api\/v1\/?$/, '');
                                                const normalizedPath = report.pdfUrl.startsWith('/') ? report.pdfUrl : `/${report.pdfUrl}`;
                                                window.open(report.pdfUrl.startsWith('http') ? report.pdfUrl : `${baseUrl}${normalizedPath}`, '_blank');
                                            }}
                                        >
                                            <Download className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
