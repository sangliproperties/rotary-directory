import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDown, FileText, Loader2 } from "lucide-react";
import type { Member } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Export() {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const { toast } = useToast();

  const { data: members = [] } = useQuery<Member[]>({
    queryKey: ["/api/members"],
  });

  const generatePDF = async () => {
    setIsGeneratingPDF(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Cover Page
      doc.setFillColor(5, 118, 130);
      doc.rect(0, 0, pageWidth, pageHeight, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(36);
      doc.setFont("helvetica", "bold");
      doc.text("Rotary Club Midtown", pageWidth / 2, pageHeight / 2 - 20, {
        align: "center",
      });

      doc.setFontSize(20);
      doc.setFont("helvetica", "normal");
      doc.text("Member Directory", pageWidth / 2, pageHeight / 2 + 10, {
        align: "center",
      });

      doc.setFontSize(14);
      doc.text(new Date().getFullYear().toString(), pageWidth / 2, pageHeight / 2 + 30, {
        align: "center",
      });

      doc.setFontSize(12);
      doc.text(`Total Members: ${members.length}`, pageWidth / 2, pageHeight - 30, {
        align: "center",
      });

      // Member Directory Pages
      doc.addPage();
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.text("Member Directory", 14, 20);

      const tableData = members.map((member) => [
        `${member.firstName} ${member.lastName}`,
        member.designation || "-",
        member.company || "-",
        member.email,
        member.phone || "-",
        member.status,
      ]);

      autoTable(doc, {
        startY: 30,
        head: [["Name", "Designation", "Company", "Email", "Phone", "Status"]],
        body: tableData,
        theme: "striped",
        headStyles: {
          fillColor: [5, 118, 130],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        },
        styles: {
          fontSize: 10,
          cellPadding: 4,
        },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 35 },
          2: { cellWidth: 35 },
          3: { cellWidth: 40 },
          4: { cellWidth: 25 },
          5: { cellWidth: 20 },
        },
        margin: { top: 30, bottom: 20 },
        didDrawPage: (data) => {
          // Footer
          doc.setFontSize(10);
          doc.setTextColor(128);
          doc.text(
            `Generated on ${new Date().toLocaleDateString()}`,
            14,
            pageHeight - 10
          );
          doc.text(
            `Page ${data.pageNumber}`,
            pageWidth - 30,
            pageHeight - 10
          );
        },
      });

      doc.save(`Rotary_Club_Directory_${new Date().toISOString().split("T")[0]}.pdf`);

      toast({
        title: "Success",
        description: "PDF directory generated successfully",
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Error",
        description: "Failed to generate PDF directory",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const exportCSV = async () => {
    setIsExportingCSV(true);
    try {
      const response = await fetch("/api/members/export/csv");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `members_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success",
        description: "CSV file exported successfully",
      });
    } catch (error) {
      console.error("Error exporting CSV:", error);
      toast({
        title: "Error",
        description: "Failed to export CSV file",
        variant: "destructive",
      });
    } finally {
      setIsExportingCSV(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-semibold">Export Data</h1>
        <p className="text-muted-foreground mt-2">
          Download member directory in PDF or CSV format
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        <Card className="hover-elevate transition-all duration-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle>PDF Directory</CardTitle>
                <CardDescription>Generate professional directory</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Create a beautifully formatted PDF directory with member photos, contact information,
              and club branding. Perfect for printing or digital distribution.
            </p>
            <Button
              onClick={generatePDF}
              disabled={isGeneratingPDF || members.length === 0}
              className="w-full"
              data-testid="button-generate-pdf"
            >
              {isGeneratingPDF ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate PDF
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card className="hover-elevate transition-all duration-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <FileDown className="w-6 h-6 text-chart-2" />
              </div>
              <div>
                <CardTitle>CSV Export</CardTitle>
                <CardDescription>Download data for backup</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Export all member data to CSV format for backup, external analysis, or importing into
              other systems. Includes all member fields and contact information.
            </p>
            <Button
              onClick={exportCSV}
              disabled={isExportingCSV || members.length === 0}
              variant="outline"
              className="w-full"
              data-testid="button-export-csv"
            >
              {isExportingCSV ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 mr-2" />
                  Export CSV
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {members.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No members to export</h3>
            <p className="text-sm text-muted-foreground">
              Add members to your directory before exporting data
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
