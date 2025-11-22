import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  insertMemberSchema,
  type Member,
  type InsertMember,
} from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface MemberFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: InsertMember) => void;
  member?: Member | null;
  isPending: boolean;
}

export function MemberFormModal({
  open,
  onClose,
  onSubmit,
  member,
  isPending,
}: MemberFormModalProps) {
  const [photoUrl, setPhotoUrl] = useState<string>(member?.photoUrl || "");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const form = useForm<InsertMember>({
    resolver: zodResolver(insertMemberSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      designation: "",
      company: "",
      email: "",
      phone: "",
      rotaryNo: "", // 🆕 add here
      address: "",
      photoUrl: "",
      status: "active",
    },
  });

  // ✅ Whenever "member" changes (Edit button clicked), reset form values
  useEffect(() => {
    if (member) {
      form.reset({
        firstName: member.firstName || "",
        lastName: member.lastName || "",
        designation: member.designation || "",
        company: member.company || "",
        email: member.email || "",
        phone: member.phone || "",
        rotaryNo: member.rotaryNo || "",
        address: member.address || "",
        photoUrl: member.photoUrl || "",
        status: member.status || "active",
      });
      setPhotoUrl(member.photoUrl || "");
    } else {
      // Clear form when adding a new member
      form.reset({
        firstName: "",
        lastName: "",
        designation: "",
        company: "",
        email: "",
        phone: "",
        rotaryNo: "", // 🆕 add here too
        address: "",
        photoUrl: "",
        status: "active",
      });
      setPhotoUrl("");
    }
  }, [member, form]);

  // ✅ Handle local photo upload
  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    const formData = new FormData();
    formData.append("photo", file);

    try {
      const response = await fetch("/api/members/photo", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to upload photo");

      const data = await response.json();
      const fileUrl = data.fileUrl;
      setPhotoUrl(fileUrl);
      form.setValue("photoUrl", fileUrl);
    } catch (error) {
      console.error("Error uploading photo:", error);
      alert("Photo upload failed. Please try again.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = (data: InsertMember) => {
    onSubmit({ ...data, photoUrl });
  };

  const removePhoto = () => {
    setPhotoUrl("");
    form.setValue("photoUrl", "");
  };

  const getInitials = () => {
    const firstName = form.watch("firstName");
    const lastName = form.watch("lastName");
    return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            {member ? "Edit Member" : "Add New Member"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Photo Upload Section */}
            <div className="flex items-center gap-6">
              <div className="relative">
                <Avatar className="w-32 h-32 rounded-lg">
                  <AvatarImage src={photoUrl || ""} className="object-cover" />
                  <AvatarFallback className="text-2xl font-semibold rounded-lg">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                {photoUrl && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full"
                    onClick={removePhoto}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                )}
              </div>

              <div className="flex-1">
                <Label
                  htmlFor="photo"
                  className="flex items-center justify-center border border-dashed border-gray-400 rounded-md py-2 px-3 cursor-pointer hover:bg-gray-50"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {uploadingPhoto
                    ? "Uploading..."
                    : photoUrl
                    ? "Change Photo"
                    : "Upload Photo"}
                </Label>
                <Input
                  id="photo"
                  type="file"
                  accept="image/png, image/jpeg"
                  className="hidden"
                  onChange={handlePhotoChange}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Maximum file size: 2MB. Supported formats: JPG, PNG
                </p>
              </div>
            </div>

            {/* ---- Member Details Fields ---- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: "firstName", label: "First Name", required: true },
                { name: "lastName", label: "Last Name", required: true },
                { name: "designation", label: "Designation" },
                { name: "company", label: "Company" },
                { name: "email", label: "Email", required: true, type: "email" },
                { name: "phone", label: "Phone" },
              ].map((field) => (
                <FormField
                  key={field.name}
                  control={form.control}
                  name={field.name as keyof InsertMember}
                  render={({ field: f }) => (
                    <FormItem>
                      <FormLabel>
                        {field.label}
                        {field.required && (
                          <span className="text-destructive">*</span>
                        )}
                      </FormLabel>
                      <FormControl>
                        <Input {...f} type={field.type || "text"} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </div>

            <FormField
  control={form.control}
  name="rotaryNo"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Rotary No.</FormLabel>
      <FormControl>
        <Input placeholder="Enter Rotary Number" {...field} />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>


            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || uploadingPhoto}>
                {isPending ? "Saving..." : member ? "Update Member" : "Add Member"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
