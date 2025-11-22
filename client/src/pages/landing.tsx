import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Users, FileText, Download, Shield } from "lucide-react";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation(); // ✅ Wouter navigation

  async function handleLocalLogin() {
    try {
      const res = await fetch("http://127.0.0.1:3000/api/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include", 
  body: JSON.stringify({
    email: "admin@local.test",
    password: "admin123",
  }),
});
     if (res.ok) {
        // ✅ Wait for session to set, then redirect
        setTimeout(() => setLocation("/"), 300);
      } else {
        const err = await res.json().catch(() => null);
        alert(err?.message || "Login failed ❌");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Something went wrong while logging in ❌");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-3xl font-bold">
              R
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold mb-4">
            Rotary Club Midtown
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Digital Directory System - Manage member information, generate professional directories, and maintain your club's records with ease.
          </p>

          <Button
            size="lg"
            onClick={handleLocalLogin}
            className="text-lg px-8"
            data-testid="button-login"
          >
            <Shield className="w-5 h-5 mr-2" />
            Admin Login
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          <Card className="hover-elevate transition-all duration-200">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Member Management</h3>
              <p className="text-sm text-muted-foreground">
                Easily add, edit, and manage member profiles with photos and contact information
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-200">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">PDF Generation</h3>
              <p className="text-sm text-muted-foreground">
                Generate professional directory PDFs with custom branding and formatting
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate transition-all duration-200">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Download className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Data Export</h3>
              <p className="text-sm text-muted-foreground">
                Export member data to CSV format for backups and external use
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Rotary Club Midtown. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
