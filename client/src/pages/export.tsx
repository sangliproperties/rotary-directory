import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileDown, FileText, Loader2 } from "lucide-react";
import type { Member } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import Papa from "papaparse";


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
      const darkBrown = [139, 90, 43];
      const mediumGray = [102, 102, 102];
      const lightBeige = [245, 242, 235];
      const iconGray = [100, 100, 100];

      // === COVER PAGE ===
      doc.setFillColor(...rotaryBlue);
      doc.rect(0, 0, pageWidth, pageHeight, "F");
      
      // Decorative circles
      doc.setFillColor(255, 255, 255);
      doc.setGState(new doc.GState({ opacity: 0.05 }));
      doc.circle(pageWidth - 30, 30, 60, "F");
      doc.circle(30, pageHeight - 30, 50, "F");
      doc.setGState(new doc.GState({ opacity: 1 }));

      // Rotary wheel icon
      const centerX = pageWidth / 2;
      const centerY = pageHeight / 2 - 40;
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(3);
      doc.circle(centerX, centerY, 25, "S");
      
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

      doc.setFontSize(18);
      doc.text("Member Directory", centerX, centerY + 85, { align: "center" });

      doc.setFontSize(14);
      const year = new Date().getFullYear();
      doc.text(`${year} Edition`, centerX, centerY + 100, { align: "center" });
      
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.5);
      doc.line(centerX - 40, centerY + 92, centerX + 40, centerY + 92);

      // Only print active members
      const activeMembers = members.filter(m => m.status === "active");
      
      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255);
      doc.text(`${activeMembers.length} Active Member${activeMembers.length !== 1 ? 's' : ''}`, centerX, pageHeight - 40, { align: "center" });
      
      if (activeMembers.length > 0) {
        doc.addPage();
        await renderMemberSection(doc, activeMembers, rotaryBlue, rotaryGold, darkBrown, mediumGray, lightBeige, iconGray);
      }

      // Add page numbers
      const totalPages = doc.getNumberOfPages();
      for (let i = 2; i <= totalPages; i++) {
        doc.setPage(i);
        
        doc.setFontSize(9);
        doc.setTextColor(...mediumGray);
        doc.setFont("helvetica", "normal");
        doc.text("Rotary Club Midtown", 14, pageHeight - 10);
        doc.text(`Page ${i - 1} of ${totalPages - 1}`, pageWidth - 14, pageHeight - 10, { align: "right" });
        
        doc.setDrawColor(230, 230, 230);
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

  const exportCSV = async () => 
      {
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

    // ✅ Handle CSV Import
const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: async (results) => {
      const rows = results.data as any[];
      let successCount = 0;

      for (const row of rows) {
        try {
          const payload = {
            firstName: row["First Name"]?.trim() || "",
            lastName: row["Last Name"]?.trim() || "",
            designation: row["Profession/Designation"]?.trim() || "",
            company: row["Company"]?.trim() || "",
            address: row["Company Address"]?.trim() || "",
            email: row["Email"]?.trim() || "",
            phone: row["Phone"]?.trim() || "",
            rotaryNo: row["Rotary No"]?.trim() || "",   // ✅ Added this line
            status: (row["Status"]?.trim()?.toLowerCase() || "active"),
            photoUrl: "", // optional
          };

          // Skip invalid rows (no firstName or email)
          if (!payload.firstName || !payload.email) continue;

          const res = await fetch("/api/members", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          if (res.ok) successCount++;
        } catch (err) {
          console.error("Error importing member:", err);
        }
      }

      toast({
        title: "Import complete",
        description: `${successCount} members imported successfully.`,
      });
    },
  });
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
                <CardDescription>Professional member cards</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Generate an elegant PDF directory with professional business card style layout, 
              member photos, and complete contact information with icons.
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

                {/* ✅ Import Members Card */}
        <Card className="hover-elevate transition-all duration-200">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                <FileDown className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <CardTitle>Import Members</CardTitle>
                <CardDescription>Upload a CSV to auto-create members</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Upload a .csv file containing member details to add multiple members automatically.
            </p>
            <input
              type="file"
              accept=".csv"
              id="memberImport"
              className="hidden"
              onChange={handleImportCSV}
            />
            <Button
              className="w-full"
              onClick={() => document.getElementById("memberImport")?.click()}
            >
              Upload CSV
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

async function renderMemberSection(
  doc: jsPDF,
  members: any[],
  rotaryBlue: number[],
  rotaryGold: number[],
  darkBrown: number[],
  mediumGray: number[],
  lightBeige: number[],
  iconGray: number[]
) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const cardSpacing = 10;
  const cardWidth = pageWidth - margin * 2;

  // ✅ Force exact positions (top, middle, bottom)
  const yPositions = [30, 115, 200]; // 3 fixed vertical positions per page
  const cardHeight = 70;             // fixed height for each card

  let cardIndex = 0;

  for (let i = 0; i < members.length; i++) {
    const member = members[i];
    const y = yPositions[cardIndex % 3];

    await drawBusinessCard(
      doc,
      member,
      margin,
      y,
      cardWidth,
      cardHeight,
      rotaryBlue,
      rotaryGold,
      darkBrown,
      mediumGray,
      lightBeige,
      iconGray
    );

    cardIndex++;

    // ✅ After every 3 cards, start a new page
    if (cardIndex % 3 === 0 && i !== members.length - 1) {
      doc.addPage();
    }
  }
}




async function drawBusinessCard
(
  doc: jsPDF,
  member: any,
  x: number,
  y: number,
  cardWidth: number,
  cardHeight: number,
  rotaryBlue: number[],
  rotaryGold: number[],
  darkBrown: number[],
  mediumGray: number[],
  lightBeige: number[],
  iconGray: number[]
) 

{
  const photoSize = 38; // Photo size for 2-column layout
  const leftPadding = 8;

  // Card background - beige
  doc.setFillColor(...lightBeige);
  doc.roundedRect(x, y, cardWidth, cardHeight, 3, 3, "F");
  
  // Photo area on left with rounded corners
  const photoX = x + leftPadding;
  const photoY = y + 6;
  const photoRadius = 3;
  
  if (member.photoUrl) {
    try {
      const img = await loadImage(member.photoUrl);
      
      // Use internal PDF commands for proper clipping
      const f2 = (x: number) => (x * doc.internal.scaleFactor).toFixed(2);
      const pageHeight = doc.internal.pageSize.height;
      
      // Save graphics state
      (doc.internal as any).write("q");
      
      // Create rounded rectangle clipping path using PDF operators
      const r = photoRadius;
      const x0 = photoX;
      const y0 = pageHeight - photoY; // PDF coordinates are bottom-up
      const x1 = photoX + photoSize;
      const y1 = pageHeight - (photoY + photoSize);
      
      // Bezier constant for circle approximation
      const k = 0.5522847498;
      const kr = k * r;
      
      // Build clipping path (clockwise from top-left)
      (doc.internal as any).write([
        f2(x0 + r), f2(y0), "m",  // Move to start
        f2(x1 - r), f2(y0), "l",  // Top edge
        f2(x1 - r + kr), f2(y0), f2(x1), f2(y0 - kr), f2(x1), f2(y0 - r), "c",  // Top-right corner
        f2(x1), f2(y1 + r), "l",  // Right edge
        f2(x1), f2(y1 + r - kr), f2(x1 - r + kr), f2(y1), f2(x1 - r), f2(y1), "c",  // Bottom-right corner
        f2(x0 + r), f2(y1), "l",  // Bottom edge
        f2(x0 + r - kr), f2(y1), f2(x0), f2(y1 + r - kr), f2(x0), f2(y1 + r), "c",  // Bottom-left corner
        f2(x0), f2(y0 - r), "l",  // Left edge
        f2(x0), f2(y0 - r + kr), f2(x0 + r - kr), f2(y0), f2(x0 + r), f2(y0), "c",  // Top-left corner
        "W", "n"  // Set clipping and end path
      ].join(" "));
      
      // Add image within clipped region
      doc.addImage(img, "JPEG", photoX, photoY, photoSize, photoSize, undefined, "FAST");
      
      // Restore graphics state
      (doc.internal as any).write("Q");
      
      // Add border for rounded photo
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.roundedRect(photoX, photoY, photoSize, photoSize, photoRadius, photoRadius, "S");
    } catch {
      drawPhotoPlaceholder(doc, photoX, photoY, photoSize);
    }
  } else {
    drawPhotoPlaceholder(doc, photoX, photoY, photoSize);
  }

// === Name & Designation (below the photo) ===
const nameX = photoX + photoSize / 2;

// ✅ Position the name right below the photo box
const nameY = photoY + photoSize + 6;

doc.setFontSize(11);
doc.setFont("helvetica", "bold");
doc.setTextColor(...darkBrown);

// Prefix RTN. and wrap text neatly
const fullName = (` ${member.firstName} ${member.lastName}`).toUpperCase();
const nameLines = doc.splitTextToSize(fullName, photoSize + 10);
nameLines.forEach((line: string, i: number) => {
  doc.text(line, nameX, nameY + i * 5, { align: "center" });
});

// ✅ Add designation just below the name
if (member.designation) {
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...mediumGray);
  const designationLines = doc.splitTextToSize(member.designation.toUpperCase(), photoSize + 10);
  designationLines.forEach((line: string, i: number) => {
    doc.text(line, nameX, nameY + nameLines.length * 5 + 4 + i * 4, { align: "center" });
  });
}


  // Contact information on right side with icons
  const contactXOffset = leftPadding + photoSize + 8; // Offset to icon position
  const contactX = x + contactXOffset;
  let contactY = y + 10;
  const iconSize = 5;
  const lineHeight = 9;
  const iconTextGap = 10; // Gap between icon and text
  const rightPadding = 8;
  const availableTextWidth = cardWidth - contactXOffset - iconTextGap - rightPadding; // Actual text width

  // Helper function to draw recognizable icons
  const drawIcon = (iconX: number, iconY: number, iconType: string) => {
    doc.setFillColor(...iconGray);
    doc.circle(iconX, iconY, iconSize / 2, "F");
    
    doc.setDrawColor(255, 255, 255);
    doc.setFillColor(255, 255, 255);
    doc.setLineWidth(0.3);
    
    const r = iconSize / 2;
    
    if (iconType === "phone") {
      // Draw phone handset
      const phoneWidth = r * 0.8;
      const phoneHeight = r * 1;
      doc.roundedRect(iconX - phoneWidth/2, iconY - phoneHeight/2, phoneWidth, phoneHeight, 0.5, 0.5, "S");
      doc.circle(iconX, iconY - phoneHeight/3, r * 0.15, "F");
      doc.circle(iconX, iconY + phoneHeight/3, r * 0.15, "F");
    } else if (iconType === "email") {
      // Draw envelope
      const envWidth = r * 1.2;
      const envHeight = r * 0.8;
      doc.rect(iconX - envWidth/2, iconY - envHeight/2, envWidth, envHeight, "S");
      // Envelope flap
      doc.line(iconX - envWidth/2, iconY - envHeight/2, iconX, iconY + envHeight/4);
      doc.line(iconX + envWidth/2, iconY - envHeight/2, iconX, iconY + envHeight/4);
    } else if (iconType === "web") {
      // Draw globe
      doc.circle(iconX, iconY, r * 0.9, "S");
      // Meridians
      doc.ellipse(iconX, iconY, r * 0.4, r * 0.9, "S");
      // Equator
      doc.line(iconX - r * 0.9, iconY, iconX + r * 0.9, iconY);
    } else if (iconType === "address") {
      // Draw location pin
      const pinWidth = r * 0.8;
      const pinHeight = r * 1.2;
      // Top circle of pin
      doc.circle(iconX, iconY - pinHeight/4, r * 0.5, "S");
      // Pin point (triangle)
      doc.setFillColor(255, 255, 255);
      const pointY = iconY + pinHeight/3;
      doc.triangle(
        iconX, pointY,
        iconX - pinWidth/2, iconY + pinHeight/6,
        iconX + pinWidth/2, iconY + pinHeight/6,
        "F"
      );
    }
    else if (iconType === "rotary") {
  // Rotary gear-like icon
  const rOuter = r * 0.9;
  const rInner = r * 0.4;
  // Outer circle
  doc.circle(iconX, iconY, rOuter, "S");
  // Inner circle
  doc.circle(iconX, iconY, rInner, "S");
  // Spokes
  for (let i = 0; i < 6; i++) {
    const angle = (i * 60 * Math.PI) / 180;
    const x1 = iconX + Math.cos (angle) * rInner;
    const y1 = iconY + Math.sin(angle) * rInner;
    const x2 = iconX + Math.cos(angle) * rOuter;
    const y2 = iconY + Math.sin(angle) * rOuter;
    doc.line(x1, y1, x2, y2);
  }
}

  };

  
// Rotary No. (display with its own icon)
if (member.rotaryNo) {
  // Draw a unique Rotary icon (gear-style circle)
  drawIcon(contactX, contactY, "rotary");

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...darkBrown);
  doc.text(`Rotary No: ${member.rotaryNo}`, contactX + 10, contactY + 2);

  contactY += lineHeight;
}



  // Phone
  if (member.phone) {
    drawIcon(contactX, contactY, "phone");
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...darkBrown);
    doc.text(member.phone, contactX + 10, contactY + 2);
    contactY += lineHeight;
  }

  // Email
  if (member.email) {
    drawIcon(contactX, contactY, "email");
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...darkBrown);
    const emailLines = doc.splitTextToSize(member.email, availableTextWidth);
    emailLines.forEach((line: string, idx: number) => {
      doc.text(line, contactX + 10, contactY + 2 + (idx * 4));
    });
    contactY += lineHeight + (Math.max(0, emailLines.length - 1) * 4);
  }

  // Company (as website line)
  if (member.company) {
    drawIcon(contactX, contactY, "web");
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...darkBrown);
    const companyLines = doc.splitTextToSize(member.company, availableTextWidth);
    companyLines.forEach((line: string, idx: number) => {
      doc.text(line, contactX + 10, contactY + 2 + (idx * 4));
    });
    contactY += lineHeight + (Math.max(0, companyLines.length - 1) * 4);
  }

  // Address
  if (member.address) {
    drawIcon(contactX, contactY, "address");
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...darkBrown);
    const addressLines = doc.splitTextToSize(member.address, availableTextWidth);
    addressLines.forEach((line: string, idx: number) => {
      doc.text(line, contactX + 10, contactY + 2 + (idx * 4));
    });
    contactY += lineHeight + (Math.max(0, addressLines.length - 1) * 4);
  }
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

function drawPhotoPlaceholder(doc: jsPDF, x: number, y: number, size: number) {
  const radius = 3;
  
  // Light gray background with rounded corners
  doc.setFillColor(220, 220, 220);
  doc.roundedRect(x, y, size, size, radius, radius, "F");
  
  // Border with rounded corners
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.roundedRect(x, y, size, size, radius, radius, "S");
  
  // Person icon
  doc.setFillColor(180, 180, 180);
  doc.circle(x + size / 2, y + size * 0.35, size * 0.15, "F");
  
  const bodyY = y + size * 0.55;
  const bodyWidth = size * 0.5;
  const bodyHeight = size * 0.35;
  doc.ellipse(x + size / 2, bodyY, bodyWidth / 2, bodyHeight / 2, "F");
}
