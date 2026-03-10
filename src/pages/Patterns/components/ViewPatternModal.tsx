// components/Forms/PatternForm.tsx
import { useState, useEffect } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Badge, { BadgeColor } from "../../../components/ui/badge/Badge";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Save, Eye } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { patternsApi, Pattern, CreatePatternRequest, PatternPosition, CreateTemplateResponse } from "../services/patternsApi";

interface PatternFormProps {
  pattern?: Pattern | null;
  mode: "view" | "edit" | "create";
  onClose: () => void;
  onSave?: (pattern: Pattern) => void;
}

interface TicketCell {
  row: number;
  col: number;
  number: number;
  selected: boolean;
}

export default function ViewPatternModal({ pattern, mode, onClose, onSave }: PatternFormProps) {
  const defaultPattern: CreatePatternRequest = {
    pattern_name: "",
    description: "",
    logic_type: "position_based",
    rules: {
      type: "specific_positions",
      positions: []
    },
    is_active: true
  };

  const [formData, setFormData] = useState<CreatePatternRequest>(defaultPattern);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [ticketCells, setTicketCells] = useState<TicketCell[][]>([]);
  const [templateData, setTemplateData] = useState<CreateTemplateResponse['data'] | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { getToken } = useAuth();

  // Fetch template data for logic types
  useEffect(() => {
    const fetchTemplateData = async () => {
      setLoadingTemplate(true);
      try {
        const token = getToken();
        if (!token) {
          throw new Error('No authentication token found');
        }
        const data = await patternsApi.getCreateTemplate(token);
        setTemplateData(data);
      } catch (error) {
        console.error('Error fetching template data:', error);
        // If API fails, use default logic types
        setTemplateData({
          logic_types: {
            "all_numbers": "All Numbers",
            "count_based": "Count Based",
            "row_complete": "Row Complete",
            "position_based": "Position Based",
            "number_based": "Number Based",
            "number_range": "Number Range",
          },
          sample_patterns: {},
          position_examples: [],
          ticket_structure: {
            rows: 3,
            positions_per_row: 5,
            total_numbers: 15,
            number_range: "1-90"
          }
        });
      } finally {
        setLoadingTemplate(false);
      }
    };

    fetchTemplateData();
  }, [getToken]);

  // Initialize ticket grid
  const initializeTicket = () => {
    const cells: TicketCell[][] = [];
    
    for (let row = 0; row < 3; row++) {
      const rowCells: TicketCell[] = [];
      for (let col = 0; col < 5; col++) {
        rowCells.push({
          row: row + 1,
          col: col + 1,
          number: 0,
          selected: false
        });
      }
      cells.push(rowCells);
    }
    setTicketCells(cells);
  };

  // Initialize form based on pattern or default
  useEffect(() => {
    if (pattern) {
      setFormData({
        pattern_name: pattern.pattern_name,
        description: pattern.description,
        logic_type: pattern.pattern_logic.logic_type,
        rules: pattern.pattern_logic.rules,
        is_active: pattern.is_active
      });

      // If position based pattern, initialize ticket with selected positions
      if (pattern.pattern_logic.logic_type === 'position_based' && pattern.pattern_logic.rules.positions) {
        initializeTicketWithPositions(pattern.pattern_logic.rules.positions);
      }
    } else {
      setFormData(defaultPattern);
      initializeTicket();
    }
  }, [pattern]);

  const initializeTicketWithPositions = (positions: PatternPosition[]) => {
    const cells: TicketCell[][] = [];
    
    for (let row = 0; row < 3; row++) {
      const rowCells: TicketCell[] = [];
      for (let col = 0; col < 5; col++) {
        const isSelected = positions.some(pos => 
          pos.row === row + 1 && pos.position === col + 1
        );
        rowCells.push({
          row: row + 1,
          col: col + 1,
          number: 0,
          selected: isSelected
        });
      }
      cells.push(rowCells);
    }
    setTicketCells(cells);
  };

  // Generate logic type options from template data
  const logicTypeOptions = templateData?.logic_types 
  ? Object.entries(templateData.logic_types)
      .filter(([value]) => value !== "custom")
      .map(([value, label]) => ({
        value,
        label
      }))
  : [
      { value: "position_based", label: "Position Based" },
      { value: "row_complete", label: "Row Complete" },
      { value: "all_numbers", label: "All Numbers" },
      { value: "count_based", label: "Count Based" },
      { value: "number_based", label: "Number Based" },
      { value: "number_range", label: "Number Range" },
    ];

  const statusOptions = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  const rowOptions = [
    { value: "1", label: "Top Row" },
    { value: "2", label: "Middle Row" },
    { value: "3", label: "Bottom Row" },
  ];

  const numberTypeOptions = [
    { value: "largest_numbers", label: "Largest Numbers" },
    { value: "smallest_numbers", label: "Smallest Numbers" }
  ];

  const handleInputChange = (field: keyof CreatePatternRequest, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSelectChange = (field: keyof CreatePatternRequest) => (value: string) => {
    const newFormData = {
      ...formData,
      [field]: value as any
    };

    // Reset rules when logic type changes
    if (field === 'logic_type') {
      switch (value) {
        case 'position_based':
          newFormData.rules = { 
            type: 'specific_positions', 
            positions: [] 
          };
          initializeTicket();
          break;
        case 'row_complete':
          newFormData.rules = { 
            type: 'complete_row', 
            row_number: 1 
          };
          break;
        case 'count_based':
          newFormData.rules = { 
            type: 'first_n_numbers', 
            count: 5 
          };
          break;
        case 'all_numbers':
          newFormData.rules = { 
            type: 'complete_ticket', 
            required_numbers: 15 
          };
          break;
        case 'number_based':
          newFormData.rules = { 
            type: 'largest_numbers', 
            count: 5 
          };
          break;
        case 'number_range':
          newFormData.rules = { 
            type: 'number_range', 
            min: 1, 
            max: 30 
          };
          break;
        default:
          newFormData.rules = { type: 'specific_positions', positions: [] };
      }
    }

    setFormData(newFormData);
    setSubmitError(null); // Clear any previous errors when form changes
  };

  const handleRulesChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      rules: {
        ...prev.rules,
        [field]: value
      }
    }));
    setSubmitError(null); // Clear any previous errors when form changes
  };

  const handleTicketCellClick = (row: number, col: number) => {
    if (mode === "view") return;

    const newCells = [...ticketCells];
    const cell = newCells[row][col];
    cell.selected = !cell.selected;

    // Update positions in form data
    const positions: PatternPosition[] = [];
    newCells.forEach((rowCells, rowIndex) => {
      rowCells.forEach((cell, colIndex) => {
        if (cell.selected) {
          positions.push({
            row: rowIndex + 1,
            position: colIndex + 1
          });
        }
      });
    });

    setFormData(prev => ({
      ...prev,
      rules: {
        ...prev.rules,
        positions
      }
    }));

    setTicketCells(newCells);
    setSubmitError(null); // Clear any previous errors when form changes
  };

  // Validate form data before submission
  const validateFormData = (data: CreatePatternRequest): string | null => {
    if (!data.pattern_name.trim()) {
      return "Pattern name is required";
    }

    if (!data.description.trim()) {
      return "Description is required";
    }

    // Validate rules based on logic type
    switch (data.logic_type) {
      case 'position_based':
        if (!data.rules.positions || data.rules.positions.length === 0) {
          return "At least one position must be selected for position-based patterns";
        }
        break;
      
      case 'row_complete':
        if (!data.rules.row_number || data.rules.row_number < 1 || data.rules.row_number > 3) {
          return "Please select a valid row (1-3) for row complete pattern";
        }
        break;
      
      case 'count_based':
        if (!data.rules.count || data.rules.count < 1 || data.rules.count > 15) {
          return "Please enter a valid count between 1 and 15 for count-based pattern";
        }
        break;
      
      case 'number_based':
        if (!data.rules.count || data.rules.count < 1 || data.rules.count > 15) {
          return "Please enter a valid count between 1 and 15 for number-based pattern";
        }
        break;
      
      case 'number_range':
        if (!data.rules.min || !data.rules.max || data.rules.min >= data.rules.max) {
          return "Please enter valid min and max values for number range pattern";
        }
        if (data.rules.min < 1 || data.rules.max > 90) {
          return "Number range must be between 1 and 90";
        }
        break;
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if ((mode === "edit" || mode === "create") && onSave) {
      // Validate form data
      const validationError = validateFormData(formData);
      if (validationError) {
        setSubmitError(validationError);
        return;
      }

      setIsSubmitting(true);
      try {
        const token = getToken();
        if (!token) {
          throw new Error('No authentication token found');
        }

        // Log the data being sent for debugging
        console.log('Submitting pattern data:', JSON.stringify(formData, null, 2));

        if (mode === "create") {
          const newPattern = await patternsApi.createPattern(token, formData);
          onSave(newPattern);
        } else {
          // For edit mode, you would call an update API here
          // For now, we'll just call onSave with the form data
          // You'll need to implement the update API call
          onSave(pattern as Pattern);
        }
      } catch (error) {
        console.error('Error saving pattern:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to save pattern';
        setSubmitError(errorMessage);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const isViewMode = mode === "view";
  const isCreateMode = mode === "create";

  const disabledInputClass = "bg-white text-gray-900 border-gray-300 dark:bg-gray-800 dark:text-white dark:border-gray-600 cursor-not-allowed";

  const getLogicTypeColor = (type: string): BadgeColor => {
    switch (type) {
      case "position_based": return "info";
      case "row_complete": return "success";
      case "all_numbers": return "warning";
      case "count_based": return "primary";
      case "number_based": return "light";
      case "number_range": return "error";
      default: return "primary";
    }
  };

  // Get display label for logic type
  const getLogicTypeDisplayLabel = (type: string) => {
    return templateData?.logic_types?.[type] || 
      type.split('_').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
  };

  // Render logic type specific form fields
  const renderLogicTypeFields = () => {
    switch (formData.logic_type) {
      case 'position_based':
        return (
          <div>
            <Label>Select Positions</Label>
            <div className="mt-2">
              <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                <div className="bg-gray-100 dark:bg-gray-800 p-4">
                  <div className="grid grid-cols-5 gap-1">
                    {ticketCells[0]?.map((_, colIndex) => (
                      <div key={colIndex} className="text-center text-xs font-medium text-gray-600 dark:text-gray-300 py-1">
                        Col {colIndex + 1}
                      </div>
                    ))}
                  </div>
                  
                  {ticketCells.map((row, rowIndex) => (
                    <div key={rowIndex} className="grid grid-cols-5 gap-1 mt-1">
                      {row.map((cell, colIndex) => (
                        <button
                          key={colIndex}
                          type="button"
                          onClick={() => handleTicketCellClick(rowIndex, colIndex)}
                          className={`
                            p-4 border border-gray-300 dark:border-gray-600 rounded text-sm font-medium transition-all
                            ${cell.selected 
                              ? 'bg-blue-600 text-white border-blue-700' 
                              : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600'
                            }
                            ${isViewMode ? 'cursor-not-allowed' : 'cursor-pointer'}
                          `}
                          disabled={isViewMode}
                        >
                          {cell.selected ? '✓' : ''}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mt-2">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>Selected positions:</strong> {formData.rules.positions?.length || 0}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Click on cells to select positions. Selected positions will be saved as coordinates (row, column).
                </p>
              </div>
            </div>
          </div>
        );

      case 'row_complete':
        return (
          <div>
            <Label htmlFor="row_number">Select Row</Label>
            {isViewMode ? (
              <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
                <p className="text-gray-700 dark:text-gray-300">
                  {formData.rules.row_number === 1 ? 'Top Row' : 
                   formData.rules.row_number === 2 ? 'Middle Row' : 'Bottom Row'}
                </p>
              </div>
            ) : (
              <Select
                options={rowOptions}
                defaultValue={formData.rules.row_number?.toString() || "1"}
                onChange={(value) => handleRulesChange('row_number', parseInt(value))}
                placeholder="Select row"
              />
            )}
          </div>
        );

      case 'count_based':
        return (
          <div>
            <Label htmlFor="count">Number of Numbers</Label>
            {isViewMode ? (
              <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
                <p className="text-gray-700 dark:text-gray-300">
                  First {formData.rules.count} numbers
                </p>
              </div>
            ) : (
              <Input
                id="count"
                type="number"
                value={formData.rules.count || 5}
                onChange={(e) => handleRulesChange('count', parseInt(e.target.value))}
                min="1"
                max="15"
                placeholder="Enter number of numbers"
              />
            )}
          </div>
        );

      case 'all_numbers':
        return (
          <div>
            <Label>Pattern Type</Label>
            <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
              <p className="text-gray-700 dark:text-gray-300">
                Complete Ticket - All 15 numbers
              </p>
              {!isViewMode && (
                <p className="text-xs text-gray-500 mt-1">
                  This pattern will be completed when all 15 numbers on the ticket are claimed.
                </p>
              )}
            </div>
          </div>
        );

      case 'number_based':
        return (
          <div>
            <Label htmlFor="number_count">Number Count</Label>
            {isViewMode ? (
              <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
                <p className="text-gray-700 dark:text-gray-300">
                  {formData.rules.type === 'largest_numbers' ? 'Largest' : 'Smallest'} {formData.rules.count} numbers
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <Select
                  options={numberTypeOptions}
                  defaultValue={formData.rules.type || 'largest_numbers'}
                  onChange={(value) => handleRulesChange('type', value)}
                  placeholder="Select number type"
                />
                <Input
                  id="number_count"
                  type="number"
                  value={formData.rules.count || 5}
                  onChange={(e) => handleRulesChange('count', parseInt(e.target.value))}
                  min="1"
                  max="15"
                  placeholder="Enter number of numbers"
                />
              </div>
            )}
          </div>
        );

      case 'number_range':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="min_number">Minimum Number</Label>
              {isViewMode ? (
                <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
                  <p className="text-gray-700 dark:text-gray-300">{formData.rules.min}</p>
                </div>
              ) : (
                <Input
                  id="min_number"
                  type="number"
                  value={formData.rules.min || 1}
                  onChange={(e) => handleRulesChange('min', parseInt(e.target.value))}
                  min="1"
                  max="90"
                  placeholder="Enter minimum number"
                />
              )}
            </div>
            <div>
              <Label htmlFor="max_number">Maximum Number</Label>
              {isViewMode ? (
                <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
                  <p className="text-gray-700 dark:text-gray-300">{formData.rules.max}</p>
                </div>
              ) : (
                <Input
                  id="max_number"
                  type="number"
                  value={formData.rules.max || 30}
                  onChange={(e) => handleRulesChange('max', parseInt(e.target.value))}
                  min="1"
                  max="90"
                  placeholder="Enter maximum number"
                />
              )}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40">
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
            {isCreateMode ? "Create New Pattern" : isViewMode ? "Pattern Details" : "Edit Pattern"} 
            {pattern?.pattern_name && ` - ${pattern.pattern_name.substring(0, 30)}...`}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {submitError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg dark:bg-red-900/20 dark:border-red-800">
              <p className="text-red-700 dark:text-red-400 text-sm">
                <strong>Error:</strong> {submitError}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6">
            <ComponentCard title="Pattern Information">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="pattern_name">Pattern Name</Label>
                  <Input
                    id="pattern_name"
                    type="text"
                    value={formData.pattern_name}
                    onChange={(e) => handleInputChange('pattern_name', e.target.value)}
                    disabled={isViewMode}
                    placeholder="Enter pattern name"
                    className={isViewMode ? disabledInputClass : ""}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  {isViewMode ? (
                    <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800 min-h-[80px]">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{formData.description}</p>
                    </div>
                  ) : (
                    <TextArea
                      value={formData.description}
                      onChange={(value) => handleInputChange('description', value)}
                      rows={3}
                      placeholder="Enter pattern description..."
                      className="min-h-[80px]"
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Logic Type</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                          color={getLogicTypeColor(formData.logic_type)}
                        >
                          {getLogicTypeDisplayLabel(formData.logic_type)}
                        </Badge>
                      </div>
                    ) : (
                      <Select
                        options={logicTypeOptions}
                        defaultValue={formData.logic_type}
                        onChange={handleSelectChange('logic_type')}
                        placeholder="Select logic type"
                        
                      />
                    )}
                    {loadingTemplate && (
                      <p className="text-xs text-gray-500 mt-1">Loading logic types...</p>
                    )}
                  </div>

                  <div>
                    <Label>Status</Label>
                    {isViewMode ? (
                      <div className="pt-2">
                        <Badge
                          size="sm"
                          color={formData.is_active ? "success" : "light"}
                        >
                          {formData.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    ) : (
                      <Select
                        options={statusOptions}
                        defaultValue={formData.is_active ? "active" : "inactive"}
                        onChange={(value) => handleInputChange('is_active', value === "active")}
                        placeholder="Select status"
                      />
                    )}
                  </div>
                </div>
              </div>
            </ComponentCard>

            <ComponentCard title="Pattern Configuration">
              <div className="space-y-4">
                {renderLogicTypeFields()}
              </div>
            </ComponentCard>
          </div>

          <div className="flex justify-end gap-3 pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              <Eye size={16} />
              {showPreview ? "Hide Preview" : "Preview Pattern"}
            </button>
            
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
                {isSubmitting ? "Saving..." : isCreateMode ? "Create Pattern" : "Save Changes"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}