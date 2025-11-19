import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";

interface UserProfileProps {
  name: string;
  avatar?: string;
  stars: number;
  role?: "pooler" | "master" | "admin";
}

export const UserProfile = ({ name, avatar, stars, role = "pooler" }: UserProfileProps) => {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const roleColors = {
    pooler: "text-black dark:text-white",
    master: "text-black dark:text-white",
    admin: "text-black dark:text-white",
  };

  return (
    <div className="border-2 rounded-lg p-8 text-center bg-card">
      <Avatar className="w-24 h-24 mx-auto mb-4 border-2 border-border">
        <AvatarImage src={avatar} alt={name} />
        <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
          {initials}
        </AvatarFallback>
      </Avatar>
      <h2 className="text-3xl font-bold mb-2">{name}</h2>
      <p className={`text-sm font-medium mb-4 ${roleColors[role]} uppercase tracking-wide`}>
        {role}
      </p>
      <div className="flex items-center justify-center gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-6 h-6 ${
              i < stars ? "fill-yellow text-yellow" : "fill-muted text-muted"
            }`}
          />
        ))}
      </div>
      <p className="text-2xl font-bold mt-2">{stars}/5 Stars</p>
    </div>
  );
};
