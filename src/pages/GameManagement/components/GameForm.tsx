import { useState } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Badge from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { Eye, Trash2, X, Save, Calendar, Users, Clock } from "lucide-react";

interface Game {
  id: number;
  gameName: string;
  host: string;
  category: string;
  date: string;
  time: string;
  duration: string;
  maxPlayers: number;
  ticketPrice: string;
  status: "Upcoming" | "Ongoing" | "Completed";
  description?: string;
  rules?: string;
  prizes?: string;
}

interface GameFormProps {
  game: Game;
  mode: "view" | "edit";
  onClose: () => void;
  onSave?: (game: Game) => void;
}

export default function GameForm({ game, mode, onClose, onSave }: GameFormProps) {
  const [formData, setFormData] = useState<Game>(game);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categoryOptions = [
    { value: "Party", label: "Party" },
    { value: "Quiz", label: "Quiz" },
    { value: "Spin Wheel", label: "Spin Wheel" },
    { value: "Trivia", label: "Trivia" },
    { value: "Lottery", label: "Lottery" },
  ];

  const statusOptions = [
    { value: "Upcoming", label: "Upcoming" },
    { value: "Ongoing", label: "Ongoing" },
    { value: "Completed", label: "Completed" },
  ];

  const hostOptions = [
    { value: "Rahul Sharma", label: "Rahul Sharma" },
    { value: "Sneha Patil", label: "Sneha Patil" },
    { value: "Rohit Mehta", label: "Rohit Mehta" },
    { value: "Aman Gupta", label: "Aman Gupta" },
    { value: "Kavya Nair", label: "Kavya Nair" },
    { value: "Divya Nair", label: "Divya Nair" },
    { value: "priti deshmukh", label: "priti deshmukh" },
  ];

  const handleInputChange = (field: keyof Game, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSelectChange = (field: keyof Game) => (value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "edit" && onSave) {
      setIsSubmitting(true);
      try {
        await onSave(formData);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const isViewMode = mode === "view";
  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {isViewMode ? "Game Details" : "Edit Game"} - {game.gameName}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Basic Information */}
              <ComponentCard title="Basic Information">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="gameName">Game Name</Label>
                    <Input
                      id="gameName"
                      type="text"
                      value={formData.gameName}
                      onChange={(e) => handleInputChange('gameName', e.target.value)}
                      disabled={isViewMode}
                      placeholder="Enter game name"
                    />
                  </div>

                  <div>
                    <Label>Host</Label>
                    {isViewMode ? (
                      <Input
                        type="text"
                        value={formData.host}
                        disabled
                        placeholder="Host name"
                      />
                    ) : (
                      <Select
                        options={hostOptions}
                        defaultValue={formData.host}
                        onChange={handleSelectChange('host')}
                        placeholder="Select host"
                      />
                    )}
                  </div>

                  <div>
                    <Label>Category</Label>
                    {isViewMode ? (
                      <Input
                        type="text"
                        value={formData.category}
                        disabled
                        placeholder="Category"
                      />
                    ) : (
                      <Select
                        options={categoryOptions}
                        defaultValue={formData.category}
                        onChange={handleSelectChange('category')}
                        placeholder="Select category"
                      />
                    )}
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <TextArea
                      value={formData.description || ''}
                      onChange={(value) => handleInputChange('description', value)}
                      rows={3}
                      disabled={isViewMode}
                      placeholder="Enter game description..."
                    />
                  </div>
                </div>
              </ComponentCard>

              {/* Game Rules & Prizes */}
              <ComponentCard title="Game Details">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="rules">Game Rules</Label>
                    <TextArea
                      value={formData.rules || ''}
                      onChange={(value) => handleInputChange('rules', value)}
                      rows={3}
                      disabled={isViewMode}
                      placeholder="Enter game rules..."
                    />
                  </div>

                  <div>
                    <Label htmlFor="prizes">Prizes</Label>
                    <TextArea
                      value={formData.prizes || ''}
                      onChange={(value) => handleInputChange('prizes', value)}
                      rows={2}
                      disabled={isViewMode}
                      placeholder="Enter prize details..."
                    />
                  </div>
                </div>
              </ComponentCard>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Schedule & Timing */}
              <ComponentCard title="Schedule & Timing">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Date</Label>
                      <div className="relative">
                        <Input
                          type="date"
                          value={formData.date}
                          onChange={(e) => handleInputChange('date', e.target.value)}
                          disabled={isViewMode}
                          className="pr-10"
                        />
                        <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      </div>
                    </div>
                    <div>
                      <Label>Time</Label>
                      <div className="relative">
                        <Input
                          type="time"
                          value={formData.time}
                          onChange={(e) => handleInputChange('time', e.target.value)}
                          disabled={isViewMode}
                          className="pr-10"
                        />
                        <Clock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="duration">Duration</Label>
                    <Input
                      id="duration"
                      type="text"
                      value={formData.duration}
                      onChange={(e) => handleInputChange('duration', e.target.value)}
                      disabled={isViewMode}
                      placeholder="e.g., 2 hours"
                    />
                  </div>
                </div>
              </ComponentCard>

              {/* Game Settings */}
              <ComponentCard title="Game Settings">
                <div className="space-y-4">
                  <div>
                    <Label>Status</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                          color={
                            formData.status === "Completed"
                              ? "success"
                              : formData.status === "Ongoing"
                              ? "warning"
                              : "info"
                          }
                        >
                          {formData.status}
                        </Badge>
                      </div>
                    ) : (
                      <Select
                        options={statusOptions}
                        defaultValue={formData.status}
                        onChange={handleSelectChange('status')}
                        placeholder="Select status"
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="maxPlayers">Max Players</Label>
                      <div className="relative">
                        <Input
                          id="maxPlayers"
                          type="number"
                          value={formData.maxPlayers}
                          onChange={(e) => handleInputChange('maxPlayers', parseInt(e.target.value) || 0)}
                          disabled={isViewMode}
                          className="pr-10"
                        />
                        <Users className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="ticketPrice">Ticket Price</Label>
                      <Input
                        id="ticketPrice"
                        type="text"
                        value={formData.ticketPrice}
                        onChange={(e) => handleInputChange('ticketPrice', e.target.value)}
                        disabled={isViewMode}
                        placeholder="$0.00"
                      />
                    </div>
                  </div>
                </div>
              </ComponentCard>

              {/* Quick Actions */}
              {isViewMode && (
                <ComponentCard title="Quick Actions">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                    >
                      <Eye size={16} />
                      View Participants
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                    >
                      <Users size={16} />
                      Manage Players
                    </button>
                    <button
                      type="button"
                      className="flex items-center gap-2 px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition"
                    >
                      <Trash2 size={16} />
                      Cancel Game
                    </button>
                  </div>
                </ComponentCard>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              Cancel
            </button>
            
            {!isViewMode && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <Save size={16} />
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}