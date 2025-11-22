import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Building2, Edit, Trash2 } from "lucide-react";
import type { Member } from "@shared/schema";

interface MemberCardProps {
  member: Member;
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
}

export function MemberCard({ member, onEdit, onDelete }: MemberCardProps) {
  const getInitials = () => {
    return `${member.firstName[0]}${member.lastName[0]}`.toUpperCase();
  };

  const getStatusColor = () => {
    switch (member.status) {
      case "active":
        return "bg-chart-2 text-white";
      case "pending":
        return "bg-amber-500 text-white";
      case "inactive":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card className="hover-elevate transition-all duration-200" data-testid={`card-member-${member.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar className="w-20 h-20 rounded-full">
            <AvatarImage src={member.photoUrl || ""} className="object-cover" />
            <AvatarFallback className="text-lg font-semibold">{getInitials()}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold truncate" data-testid={`text-member-name-${member.id}`}>
                  {member.firstName} {member.lastName}
                </h3>
                {member.designation && (
                  <p className="text-sm text-muted-foreground truncate">{member.designation}</p>
                )}
              </div>
              <Badge className={getStatusColor()} data-testid={`badge-status-${member.id}`}>
                {member.status}
              </Badge>
            </div>

            {member.company && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Building2 className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{member.company}</span>
              </div>
            )}

          <div className="space-y-1 mb-4">
  <div className="flex items-center gap-2 text-sm">
    <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
    <a href={`mailto:${member.email}`} className="text-primary hover:underline truncate">
      {member.email}
    </a>
  </div>

  {member.phone && (
    <div className="flex items-center gap-2 text-sm">
      <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      <a
        href={`tel:${member.phone}`}
        className="text-muted-foreground hover:text-foreground truncate"
      >
        {member.phone}
      </a>
    </div>
  )}

  {/* 🆕 Rotary No. field */}
  {member.rotaryNo && (
    <p className="text-muted-foreground text-sm flex items-center gap-1">
      🌀 Rotary No: {member.rotaryNo}
    </p>
  )}
</div>


            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(member)}
                data-testid={`button-edit-${member.id}`}
              >
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onDelete(member)}
                data-testid={`button-delete-${member.id}`}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
