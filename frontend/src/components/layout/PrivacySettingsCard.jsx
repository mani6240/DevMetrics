import { useState, useEffect } from "react";
import { Eye, EyeOff, Users, Trophy } from "lucide-react";
import Card from "../common/Card";
import Button from "../common/Button";
import apiClient from "../../services/apiClient";

export default function PrivacySettingsCard({ user, onUpdate }) {
  const [visibility, setVisibility] = useState(user?.visibility || {});
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setVisibility(user?.visibility || {});
  }, [user]);

  const handleToggle = async (field) => {
    const newVisibility = { ...visibility, [field]: !visibility[field] };
    setVisibility(newVisibility);

    try {
      setIsSaving(true);
      setMessage("");
      const { data } = await apiClient.patch("/users/visibility", { [field]: !visibility[field] });
      setMessage("Privacy settings updated successfully!");
      setTimeout(() => setMessage(""), 3000);
      onUpdate?.(data?.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to update privacy settings");
      setVisibility(visibility); // Revert on error
    } finally {
      setIsSaving(false);
    }
  };

  const privacyOptions = [
    {
      id: "profilePublic",
      icon: Eye,
      title: "Public Profile",
      description: "Your profile can be viewed by anyone with the link",
      field: "profilePublic"
    },
    {
      id: "showRecruiterAccess",
      icon: Users,
      title: "Recruiter Discovery",
      description: "Recruiters can find and contact you",
      field: "showRecruiterAccess"
    },
    {
      id: "showLeaderboard",
      icon: Trophy,
      title: "Leaderboard Visibility",
      description: "Your rank and score appear in the public leaderboard",
      field: "showLeaderboard"
    }
  ];

  return (
    <Card className="col-span-full">
      <div className="flex items-center gap-2 mb-6">
        <Eye size={20} className="text-accent-400" />
        <h3 className="text-lg font-semibold text-white">Privacy & Visibility</h3>
      </div>

      <div className="space-y-4">
        {privacyOptions.map((option) => {
          const Icon = option.icon;
          const isEnabled = visibility[option.field] !== false;

          return (
            <div
              key={option.id}
              className="flex items-start justify-between p-4 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 transition"
            >
              <div className="flex items-start gap-3 flex-1">
                <Icon size={18} className="text-accent-400 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-white">{option.title}</h4>
                  <p className="text-sm text-slate-400">{option.description}</p>
                </div>
              </div>
              <button
                onClick={() => handleToggle(option.field)}
                disabled={isSaving}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors flex-shrink-0 ml-4 ${
                  isEnabled ? "bg-accent-500" : "bg-slate-600"
                } ${isSaving ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                    isEnabled ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {message && (
        <div className={`mt-4 p-3 rounded ${message.includes("successfully") ? "bg-green-500/20 text-green-300" : "bg-rose-500/20 text-rose-300"}`}>
          <p className="text-sm">{message}</p>
        </div>
      )}

      <div className="mt-6 p-4 bg-sky-500/10 border border-sky-500/30 rounded-lg">
        <p className="text-sm text-sky-200">
          💡 <strong>Tip:</strong> Customize which parts of your profile are visible while maintaining control over your developer presence.
        </p>
      </div>
    </Card>
  );
}
