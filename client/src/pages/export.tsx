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
      
      // Colors
      const rotaryBlue = [5, 118, 130];
      const rotaryGold = [244, 170, 0];
      const darkGray = [51, 51, 51];
      const mediumGray = [102, 102, 102];
      const lightGray = [230, 230, 230];

      // === COVER PAGE ===
      // Background gradient effect with shapes
      doc.setFillColor(...rotaryBlue);
      doc.rect(0, 0, pageWidth, pageHeight, "F");
      
      // Decorative circle (Rotary wheel inspiration)
      doc.setFillColor(255, 255, 255);
      doc.setGState(new doc.GState({ opacity: 0.05 }));
      doc.circle(pageWidth - 30, 30, 60, "F");
      doc.circle(30, pageHeight - 30, 50, "F");
      doc.setGState(new doc.GState({ opacity: 1 }));

      // Rotary wheel icon (simplified)
      const centerX = pageWidth / 2;
      const centerY = pageHeight / 2 - 40;
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(3);
      doc.circle(centerX, centerY, 25, "S");
      
      // Wheel spokes
      for (let i = 0; i < 6; i++) {
        const angle = (i * 60 * Math.PI) / 180;
        const x1 = centerX + Math.cos(angle) * 15;
        const y1 = centerY + Math.sin(angle) * 15;
        const x2 = centerX + Math.cos(angle) * 25;
        const y2 = centerY + Math.sin(angle) * 25;
        doc.line(x1, y1, x2, y2);
      }

      // Title
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(48);
      doc.setFont("helvetica", "bold");
      doc.text("ROTARY CLUB", centerX, centerY + 50, { align: "center" });
      
      doc.setFontSize(32);
      doc.setFont("helvetica", "normal");
      doc.text("MIDTOWN", centerX, centerY + 65, { align: "center" });

      // Subtitle
      doc.setFontSize(18);
      doc.setFont("helvetica", "normal");
      doc.text("Member Directory", centerX, centerY + 85, { align: "center" });

      // Year and member count
      doc.setFontSize(14);
      const year = new Date().getFullYear();
      doc.text(`${year} Edition`, centerX, centerY + 100, { align: "center" });
      
      // Decorative line
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.5);
      doc.line(centerX - 40, centerY + 92, centerX + 40, centerY + 92);

      // === MEMBER PAGES ===
      // Only print active members
      const activeMembers = members.filter(m => m.status === "active");
      
      // Display active member count on cover
      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255);
      doc.text(`${activeMembers.length} Active Member${activeMembers.length !== 1 ? 's' : ''}`, centerX, pageHeight - 40, { align: "center" });
      
      if (activeMembers.length > 0) {
        doc.addPage();
        await renderMemberSection(doc, activeMembers, rotaryBlue, rotaryGold, darkGray, mediumGray, lightGray);
      }

      // Add page numbers
      const totalPages = doc.getNumberOfPages();
      for (let i = 2; i <= totalPages; i++) {
        doc.setPage(i);
        
        // Footer
        doc.setFontSize(9);
        doc.setTextColor(...mediumGray);
        doc.setFont("helvetica", "normal");
        doc.text("Rotary Club Midtown", 14, pageHeight - 10);
        doc.text(`Page ${i - 1} of ${totalPages - 1}`, pageWidth - 14, pageHeight - 10, { align: "right" });
        
        // Header line
        doc.setDrawColor(...lightGray);
        doc.setLineWidth(0.5);
        doc.line(14, 20, pageWidth - 14, 20);
      }

      doc.save(`Rotary_Club_Midtown_Directory_${year}.pdf`);

      toast({
        title: "Success",
        description: "Professional directory PDF generated successfully",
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
          Download member directory in professional PDF or CSV format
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
                <CardDescription>Professional member directory</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Generate a professionally designed PDF directory with elegant layout, member photos, 
              complete professional details, and Rotary Club branding.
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

// Render member section with improved layout
async function renderMemberSection(
  doc: jsPDF,
  members: any[],
  rotaryBlue: number[],
  rotaryGold: number[],
  darkGray: number[],
  mediumGray: number[],
  lightGray: number[]
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  
  let currentY = 35;

  for (const member of members) {
    const cardHeight = calculateCardHeight(doc, member, pageWidth, margin);
    
    // Check if need new page
    if (currentY + cardHeight > pageHeight - 30) {
      doc.addPage();
      currentY = 35;
    }

    // Draw member card - await to ensure photos load
    await drawMemberCard(doc, member, margin, currentY, pageWidth, rotaryBlue, rotaryGold, darkGray, mediumGray, lightGray);
    
    currentY += cardHeight + 12;
  }
}

function calculateCardHeight(doc: jsPDF, member: any, pageWidth: number, margin: number): number {
  let height = 65; // Base height
  
  const contentWidth = pageWidth - margin * 2 - 85;
  
  if (member.designation) {
    const lines = doc.splitTextToSize(member.designation, contentWidth);
    height += Math.max(0, (lines.length - 1) * 5);
  }
  
  if (member.address) {
    const lines = doc.splitTextToSize(member.address, contentWidth);
    height += Math.max(0, (lines.length - 1) * 4);
  }
  
  return height;
}

async function drawMemberCard(
  doc: jsPDF,
  member: any,
  x: number,
  y: number,
  pageWidth: number,
  rotaryBlue: number[],
  rotaryGold: number[],
  darkGray: number[],
  mediumGray: number[],
  lightGray: number[]
) {
  const cardWidth = pageWidth - x * 2;
  const photoSize = 55;
  const contentX = x + photoSize + 15;
  const contentWidth = cardWidth - photoSize - 20;

  // Card background with shadow effect
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(x + 1, y + 1, cardWidth, 60, 4, 4, "F");
  
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(x, y, cardWidth, 60, 4, 4, "F");
  
  // Card border
  doc.setDrawColor(...lightGray);
  doc.setLineWidth(0.5);
  doc.roundedRect(x, y, cardWidth, 60, 4, 4, "S");

  // Photo
  if (member.photoUrl) {
    try {
      const img = await loadImage(member.photoUrl);
      doc.addImage(img, "JPEG", x + 8, y + 8, photoSize, photoSize, undefined, "FAST");
    } catch {
      drawPhotoPlaceholder(doc, x + 8, y + 8, photoSize, lightGray, mediumGray);
    }
  } else {
    drawPhotoPlaceholder(doc, x + 8, y + 8, photoSize, lightGray, mediumGray);
  }

  let textY = y + 15;

  // Name
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...darkGray);
  const name = `${member.firstName} ${member.lastName}`;
  doc.text(name, contentX, textY);
  textY += 8;

  // Designation
  if (member.designation) {
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...rotaryBlue);
    const designationLines = doc.splitTextToSize(member.designation, contentWidth);
    designationLines.forEach((line: string) => {
      doc.text(line, contentX, textY);
      textY += 5;
    });
    textY += 2;
  }

  // Company
  if (member.company) {
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...mediumGray);
    doc.text(member.company, contentX, textY);
    textY += 5;
  }

  // Address
  if (member.address) {
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...mediumGray);
    const addressLines = doc.splitTextToSize(member.address, contentWidth);
    addressLines.forEach((line: string) => {
      doc.text(line, contentX, textY);
      textY += 4;
    });
  }

  // Contact info at bottom of card
  const contactY = y + 55;
  
  if (member.email || member.phone) {
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...mediumGray);
    
    let contactText = "";
    if (member.email) contactText += member.email;
    if (member.email && member.phone) contactText += "  |  ";
    if (member.phone) contactText += member.phone;
    
    doc.text(contactText, contentX, contactY);
  }

  // Status badge
  const badgeX = x + cardWidth - 45;
  const badgeY = y + 8;
  
  if (member.status === "active") {
    doc.setFillColor(34, 197, 94);
  } else if (member.status === "inactive") {
    doc.setFillColor(239, 68, 68);
  } else {
    doc.setFillColor(234, 179, 8);
  }
  
  doc.roundedRect(badgeX, badgeY, 35, 7, 2, 2, "F");
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  doc.text(member.status.toUpperCase(), badgeX + 17.5, badgeY + 5, { align: "center" });
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function drawPhotoPlaceholder(
  doc: jsPDF,
  x: number,
  y: number,
  size: number,
  lightGray: number[],
  mediumGray: number[]
) {
  doc.setFillColor(...lightGray);
  doc.rect(x, y, size, size, "F");
  
  doc.setDrawColor(...mediumGray);
  doc.setLineWidth(0.5);
  doc.rect(x, y, size, size, "S");
  
  // Person icon
  doc.setFillColor(...mediumGray);
  doc.circle(x + size / 2, y + size * 0.35, size * 0.15, "F");
  
  const bodyY = y + size * 0.55;
  const bodyWidth = size * 0.5;
  const bodyHeight = size * 0.35;
  doc.ellipse(x + size / 2, bodyY, bodyWidth / 2, bodyHeight / 2, "F");
}
