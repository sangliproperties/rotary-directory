import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDown, FileText, Loader2 } from "lucide-react";
import type { Member } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";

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
      const margin = 14;
      const cardWidth = (pageWidth - margin * 3) / 2;
      const cardPadding = 8;
      const imageSize = 45;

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

      // Member Directory Pages with Card Layout
      doc.addPage();
      doc.setTextColor(0, 0, 0);
      
      let currentY = 20;
      let currentX = margin;
      let cardsInRow = 0;
      let pageNumber = 1;

      // Header on first page
      doc.setFontSize(24);
      doc.setFont("helvetica", "bold");
      doc.text("Member Directory", margin, currentY);
      currentY += 15;

      for (let i = 0; i < members.length; i++) {
        const member = members[i];
        
        // Calculate dynamic card height based on content
        let cardHeight = 70; // Base height
        
        // Pre-calculate line counts for dynamic height
        const textWidth = cardWidth - imageSize - cardPadding * 2 - 8;
        
        // Add extra height for long addresses
        if (member.address) {
          const addressLines = doc.splitTextToSize(member.address, textWidth);
          if (addressLines.length > 1) {
            cardHeight += (addressLines.length - 1) * 3.5;
          }
        }
        
        // Add extra height for long email
        if (member.email) {
          const emailLines = doc.splitTextToSize(member.email, cardWidth - cardPadding * 2 - 18);
          if (emailLines.length > 1) {
            cardHeight += (emailLines.length - 1) * 3;
          }
        }
        
        // Add extra height if both email and phone exist
        if (member.email && member.phone) {
          cardHeight += 4;
        }
        
        // Check if we need a new page
        if (currentY + cardHeight > pageHeight - 20) {
          doc.addPage();
          currentY = 20;
          currentX = margin;
          cardsInRow = 0;
          pageNumber++;
        }

        // Draw card background with rounded corners
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.roundedRect(currentX, currentY, cardWidth, cardHeight, 3, 3, "S");

        // Draw a subtle background
        doc.setFillColor(250, 250, 250);
        doc.roundedRect(currentX, currentY, cardWidth, cardHeight, 3, 3, "F");
        doc.roundedRect(currentX, currentY, cardWidth, cardHeight, 3, 3, "S");

        // Photo placeholder or actual photo
        const photoX = currentX + cardPadding;
        const photoY = currentY + cardPadding;
        
        if (member.photoUrl) {
          try {
            const img = await loadImage(member.photoUrl);
            doc.addImage(img, "JPEG", photoX, photoY, imageSize, imageSize);
          } catch {
            drawPhotoPlaceholder(doc, photoX, photoY, imageSize);
          }
        } else {
          drawPhotoPlaceholder(doc, photoX, photoY, imageSize);
        }

        // Member information section
        const textX = photoX + imageSize + 8;
        const textStartY = photoY + 5;

        let currentTextY = textStartY;

        // Name - allow wrapping if very long
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        const fullName = `${member.firstName} ${member.lastName}`;
        const nameLines = doc.splitTextToSize(fullName, textWidth);
        nameLines.forEach((line: string, idx: number) => {
          doc.text(line, textX, currentTextY + (idx * 5));
        });
        currentTextY += nameLines.length * 5 + 1;

        // Profession/Designation
        if (member.designation) {
          doc.setFontSize(9);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(5, 118, 130); // Rotary blue
          const designationLines = doc.splitTextToSize(member.designation, textWidth);
          designationLines.forEach((line: string, idx: number) => {
            doc.text(line, textX, currentTextY + (idx * 4));
          });
          currentTextY += designationLines.length * 4 + 2;
        }

        // Company
        if (member.company) {
          doc.setFontSize(8);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(80, 80, 80);
          const companyLines = doc.splitTextToSize(member.company, textWidth);
          companyLines.forEach((line: string, idx: number) => {
            doc.text(line, textX, currentTextY + (idx * 3.5));
          });
          currentTextY += companyLines.length * 3.5 + 1;
        }

        // Company Address - properly wrapped
        if (member.address) {
          doc.setFontSize(7);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(100, 100, 100);
          const addressLines = doc.splitTextToSize(member.address, textWidth);
          addressLines.forEach((line: string, idx: number) => {
            doc.text(line, textX, currentTextY + (idx * 3));
          });
          currentTextY += addressLines.length * 3;
        }

        // Contact section - below the photo
        let contactY = photoY + imageSize + 4;
        
        // Email with label
        if (member.email) {
          doc.setFontSize(7);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(60, 60, 60);
          doc.text("Email:", photoX, contactY);
          doc.setFont("helvetica", "normal");
          const emailLines = doc.splitTextToSize(member.email, cardWidth - cardPadding * 2 - 18);
          emailLines.forEach((line: string, idx: number) => {
            doc.text(line, photoX + 12, contactY + (idx * 3));
          });
          // Update contactY based on actual email height
          contactY += emailLines.length * 3 + 1;
        }

        // Phone with label
        if (member.phone) {
          doc.setFontSize(7);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(60, 60, 60);
          doc.text("Phone:", photoX, contactY);
          doc.setFont("helvetica", "normal");
          doc.text(member.phone, photoX + 12, contactY);
        }

        // Status badge in top right corner of card
        const statusX = currentX + cardWidth - 25;
        const statusY = currentY + 5;
        if (member.status === "active") {
          doc.setFillColor(34, 197, 94); // green
        } else if (member.status === "inactive") {
          doc.setFillColor(239, 68, 68); // red
        } else {
          doc.setFillColor(234, 179, 8); // yellow
        }
        doc.roundedRect(statusX, statusY, 20, 6, 2, 2, "F");
        doc.setFontSize(6);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(255, 255, 255);
        doc.text(member.status.toUpperCase(), statusX + 10, statusY + 4, { align: "center" });

        // Move to next card position
        cardsInRow++;
        if (cardsInRow === 2) {
          currentY += cardHeight + 8;
          currentX = margin;
          cardsInRow = 0;
        } else {
          currentX += cardWidth + margin;
        }
      }

      // Add footers to all pages
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(128);
        doc.setFont("helvetica", "normal");
        doc.text(
          `Generated on ${new Date().toLocaleDateString()}`,
          margin,
          pageHeight - 10
        );
        doc.text(
          `Page ${i} of ${totalPages}`,
          pageWidth - margin - 25,
          pageHeight - 10
        );
      }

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
                <CardDescription>Professional card-based layout</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Create a beautifully formatted PDF directory with member cards showing photos, 
              profession details, company addresses, and contact information. Perfect for printing or digital distribution.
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

// Helper function to load images
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

// Helper function to draw photo placeholder
function drawPhotoPlaceholder(doc: jsPDF, x: number, y: number, size: number) {
  doc.setFillColor(230, 230, 230);
  doc.rect(x, y, size, size, "F");
  doc.setDrawColor(200, 200, 200);
  doc.rect(x, y, size, size, "S");
  
  // Draw a simple person icon
  doc.setFillColor(180, 180, 180);
  // Head
  doc.circle(x + size / 2, y + size * 0.35, size * 0.15, "F");
  // Body
  doc.setFillColor(180, 180, 180);
  const bodyY = y + size * 0.55;
  const bodyWidth = size * 0.5;
  const bodyHeight = size * 0.35;
  doc.ellipse(x + size / 2, bodyY, bodyWidth / 2, bodyHeight / 2, "F");
}
