// components/Forms/EditPatternModal.tsx
import { useState, useEffect } from "react";
import ComponentCard from "../../../components/common/ComponentCard";
import Select from "../../../components/form/Select";
import Label from "../../../components/form/Label";
import Input from "../../../components/form/input/InputField";
import TextArea from "../../../components/form/input/TextArea";
import { X, Save, Eye } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { patternsApi, Pattern, CreatePatternRequest, PatternPosition, CreateTemplateResponse } from "../services/patternsApi";

interface EditPatternModalProps {
  pattern: Pattern;
  onClose: () => void;
  onSave: (pattern: Pattern) => void;
}

interface TicketCell {
  row: number;
  col: number;
  number: number;
  selected: boolean;
}

export default function EditPatternModal({ pattern, onClose, onSave }: EditPatternModalProps) {
  const [formData, setFormData] = useState<CreatePatternRequest>({
    pattern_name: pattern.pattern_name,
    description: pattern.description,
    logic_type: pattern.pattern_logic.logic_type,
    rules: pattern.pattern_logic.rules,
    is_active: pattern.is_active,
    
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [ticketCells, setTicketCells] = useState<TicketCell[][]>([]);
  const [templateData, setTemplateData] = useState<CreateTemplateResponse['data'] | null>(null);
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { getToken } = useAuth();

  // Close modal on Escape key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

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

  // Initialize ticket with selected positions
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

  useEffect(() => {
    // Initialize ticket with selected positions if position based
    if (pattern.pattern_logic.logic_type === 'position_based' && pattern.pattern_logic.rules.positions) {
      initializeTicketWithPositions(pattern.pattern_logic.rules.positions);
    } else {
      initializeTicket();
    }
  }, [pattern]);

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
    setSubmitError(null);
  };

  const handleRulesChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      rules: {
        ...prev.rules,
        [field]: value
      }
    }));
    setSubmitError(null);
  };

  const handleTicketCellClick = (row: number, col: number) => {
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
    setSubmitError(null);
  };

  // Close modal when clicking outside
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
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

      // Use the updatePattern API
      const updatedPattern = await patternsApi.updatePattern(token, pattern.id, formData);
      onSave(updatedPattern);
      
    } catch (error) {
      console.error('Error updating pattern:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update pattern';
      setSubmitError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render logic type specific form fields
  const renderLogicTypeFields = () => {
    switch (formData.logic_type) {
      case 'position_based':
        return (
          <div>
            <Label className="text-sm">Select Positions</Label>
            <div className="mt-1">
              <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                <div className="bg-gray-100 dark:bg-gray-800 p-2">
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
                            p-2 border border-gray-300 dark:border-gray-600 rounded text-xs font-medium transition-all
                            ${cell.selected 
                              ? 'bg-blue-600 text-white border-blue-700' 
                              : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-600'
                            }
                          `}
                        >
                          {cell.selected ? '✓' : ''}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="mt-1">
                <p className="text-xs text-gray-600 dark:text-gray-300">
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
            <Label htmlFor="row_number" className="text-sm">Select Row</Label>
            <Select
              options={rowOptions}
              defaultValue={formData.rules.row_number?.toString() || "1"}
              onChange={(value) => handleRulesChange('row_number', parseInt(value))}
              placeholder="Select row"
              className="text-sm"
            />
          </div>
        );

      case 'count_based':
        return (
          <div>
            <Label htmlFor="count" className="text-sm">Number of Numbers</Label>
            <Input
              id="count"
              type="number"
              value={formData.rules.count || 5}
              onChange={(e) => handleRulesChange('count', parseInt(e.target.value))}
              min="1"
              max="15"
              placeholder="Enter number of numbers"
              className="text-sm"
            />
          </div>
        );

      case 'all_numbers':
        return (
          <div>
            <Label className="text-sm">Pattern Type</Label>
            <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-800">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Complete Ticket - All 15 numbers
              </p>
              <p className="text-xs text-gray-500 mt-1">
                This pattern will be completed when all 15 numbers on the ticket are claimed.
              </p>
            </div>
          </div>
        );

      case 'number_based':
        return (
          <div>
            <Label htmlFor="number_count" className="text-sm">Number Count</Label>
            <div className="space-y-3">
              <Select
                options={numberTypeOptions}
                defaultValue={formData.rules.type || 'largest_numbers'}
                onChange={(value) => handleRulesChange('type', value)}
                placeholder="Select number type"
                className="text-sm"
              />
              <Input
                id="number_count"
                type="number"
                value={formData.rules.count || 5}
                onChange={(e) => handleRulesChange('count', parseInt(e.target.value))}
                min="1"
                max="15"
                placeholder="Enter number of numbers"
                className="text-sm"
              />
            </div>
          </div>
        );

      case 'number_range':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="min_number" className="text-sm">Minimum Number</Label>
              <Input
                id="min_number"
                type="number"
                value={formData.rules.min || 1}
                onChange={(e) => handleRulesChange('min', parseInt(e.target.value))}
                min="1"
                max="90"
                placeholder="Enter minimum number"
                className="text-sm"
              />
            </div>
            <div>
              <Label htmlFor="max_number" className="text-sm">Maximum Number</Label>
              <Input
                id="max_number"
                type="number"
                value={formData.rules.max || 30}
                onChange={(e) => handleRulesChange('max', parseInt(e.target.value))}
                min="1"
                max="90"
                placeholder="Enter maximum number"
                className="text-sm"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[100000] flex items-center justify-center backdrop-blur-md bg-black/40 p-4"
      onClick={handleBackdropClick}
    >
      <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
              Edit Pattern
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {pattern.pattern_name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition p-1"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          {/* Error Display */}
          {submitError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg dark:bg-red-900/20 dark:border-red-800">
              <p className="text-red-700 dark:text-red-400 text-sm">
                <strong>Error:</strong> {submitError}
              </p>
            </div>
          )}

          <div className="space-y-4">
            {/* Basic Information */}
            <ComponentCard title="Pattern Information" className="p-4">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="pattern_name" className="text-sm">Pattern Name</Label>
                  <Input
                    id="pattern_name"
                    type="text"
                    value={formData.pattern_name}
                    onChange={(e) => handleInputChange('pattern_name', e.target.value)}
                    placeholder="Enter pattern name"
                    required
                    className="text-sm"
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm">Description</Label>
                  <TextArea
                    value={formData.description}
                    onChange={(value) => handleInputChange('description', value)}
                    rows={2}
                    placeholder="Enter pattern description..."
                    className="text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm">Logic Type</Label>
                    <Select
                      options={logicTypeOptions}
                      defaultValue={formData.logic_type}
                      onChange={handleSelectChange('logic_type')}
                      placeholder="Select logic type"
                      className="text-sm"
                    />
                    {loadingTemplate && (
                      <p className="text-xs text-gray-500 mt-1">Loading logic types...</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm">Status</Label>
                    <Select
                      options={statusOptions}
                      defaultValue={formData.is_active ? "active" : "inactive"}
                      onChange={(value) => handleInputChange('is_active', value === "active")}
                      placeholder="Select status"
                      className="text-sm"
                    />
                  </div>
                </div>
              </div>
            </ComponentCard>

            {/* Logic Type Specific Configuration */}
            <ComponentCard title="Pattern Configuration" className="p-4">
              <div className="space-y-3">
                {renderLogicTypeFields()}
              </div>
            </ComponentCard> 
          </div>

          {/* Footer Actions */}
          <div className="flex justify-end gap-2 pt-3 mt-3 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-1 px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              <Eye size={14} />
              {showPreview ? "Hide Preview" : "Preview Pattern"}
            </button>
            
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800 transition"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1 px-3 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <Save size={14} />
              {isSubmitting ? "Updating..." : "Update Pattern"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}