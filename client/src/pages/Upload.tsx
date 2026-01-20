import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useUploadCsv } from "@/hooks/use-items";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UploadCloud, FileSpreadsheet, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function Upload() {
  const [stats, setStats] = useState<any>(null);
  const { mutate: uploadCsv, isPending, error } = useUploadCsv();
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
      toast({
        title: "Invalid file type",
        description: "Please upload a CSV file.",
        variant: "destructive",
      });
      return;
    }

    uploadCsv(file, {
      onSuccess: (data) => {
        setStats(data);
        toast({
          title: "Import Complete",
          description: `Successfully imported ${data.success} items.`,
        });
      },
      onError: (err) => {
        setStats(null);
        toast({
          title: "Import Failed",
          description: err.message,
          variant: "destructive",
        });
      },
    });
  }, [uploadCsv, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
    disabled: isPending,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-enter">
      <div className="text-center space-y-2">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Import Items</h1>
        <p className="text-muted-foreground">Bulk upload your inventory using a CSV file.</p>
      </div>

      <Card className="glass-panel border-none shadow-xl">
        <CardContent className="p-8">
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200
              flex flex-col items-center justify-center gap-4
              ${isDragActive ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-border hover:border-primary/50 hover:bg-muted/30'}
              ${isPending ? 'opacity-50 pointer-events-none' : ''}
            `}
          >
            <input {...getInputProps()} />
            
            <div className={`p-4 rounded-full ${isDragActive ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
              {isPending ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : (
                <UploadCloud className="w-8 h-8" />
              )}
            </div>

            <div className="space-y-1">
              <p className="text-lg font-semibold">
                {isDragActive ? "Drop the file here" : "Drag & drop your CSV file"}
              </p>
              <p className="text-sm text-muted-foreground">
                or click to browse from your computer
              </p>
            </div>
          </div>

          <div className="mt-8 p-4 bg-muted/30 rounded-xl border border-border/50">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-primary" />
              CSV Format Requirements
            </h3>
            <p className="text-sm text-muted-foreground mb-3">
              Your CSV file must have a header row with these exact columns:
            </p>
            <code className="block bg-black/80 text-white p-3 rounded-lg text-sm font-mono overflow-x-auto">
              name,expiry_date,quantity<br/>
              Milk,2024-12-31,2 cartons<br/>
              Avocados,2024-05-15,5 pieces
            </code>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="animate-enter">
          <XCircle className="h-4 w-4" />
          <AlertTitle>Import Failed</AlertTitle>
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      )}

      {stats && (
        <Card className="border-emerald-200 bg-emerald-50/50 animate-enter">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Import Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-white rounded-lg border border-emerald-100 shadow-sm">
                <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Rows</div>
              </div>
              <div className="p-3 bg-white rounded-lg border border-emerald-100 shadow-sm">
                <div className="text-2xl font-bold text-emerald-600">{stats.success}</div>
                <div className="text-xs font-medium text-emerald-600/70 uppercase tracking-wide">Success</div>
              </div>
              <div className="p-3 bg-white rounded-lg border border-emerald-100 shadow-sm">
                <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
                <div className="text-xs font-medium text-red-600/70 uppercase tracking-wide">Failed</div>
              </div>
            </div>

            {stats.errors && stats.errors.length > 0 && (
              <div className="mt-4">
                <p className="font-semibold text-red-800 mb-2">Errors:</p>
                <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                  {stats.errors.slice(0, 5).map((err: string, i: number) => (
                    <li key={i}>{err}</li>
                  ))}
                  {stats.errors.length > 5 && (
                    <li>...and {stats.errors.length - 5} more errors</li>
                  )}
                </ul>
              </div>
            )}
            
            <div className="pt-2 flex justify-end">
              <Link href="/items">
                <Button variant="outline" className="bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800">
                  View All Items
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
