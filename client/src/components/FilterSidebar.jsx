import React from 'react';
import Card from './Card';
import Button from './Button';
import { PRACTICE_AREAS } from '../constants/practiceAreas';
import './FilterSidebar.css';

const FilterSidebar = ({ filters, setFilters, onApply, onClear }) => {
  
  const handleCheckboxChange = (e, category) => {
    const { value, checked } = e.target;
    setFilters(prev => {
      const updatedArray = checked 
        ? [...(prev[category] || []), value]
        : (prev[category] || []).filter(item => item !== value);
      
      return { ...prev, [category]: updatedArray };
    });
  };

  const handleRadioChange = (e, category) => {
    setFilters(prev => ({ ...prev, [category]: e.target.value }));
  };

  return (
    <Card className="filter-sidebar">
      <h3 className="filter-title">Filters</h3>
      
      <div className="filter-section">
        <h4>Practice Areas</h4>
        <div className="filter-options scrollable">
          {PRACTICE_AREAS.map(area => (
            <label key={area} className="filter-label">
              <input 
                type="checkbox" 
                value={area}
                checked={filters.practiceAreas?.includes(area) || false}
                onChange={(e) => handleCheckboxChange(e, 'practiceAreas')}
              />
              {area}
            </label>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <h4>Experience</h4>
        <div className="filter-options">
          <label className="filter-label">
            <input type="radio" name="exp" value="" checked={!filters.experience} onChange={(e) => handleRadioChange(e, 'experience')} />
            Any Experience
          </label>
          <label className="filter-label">
            <input type="radio" name="exp" value="0-5" checked={filters.experience === '0-5'} onChange={(e) => handleRadioChange(e, 'experience')} />
            0 - 5 Years
          </label>
          <label className="filter-label">
            <input type="radio" name="exp" value="5-10" checked={filters.experience === '5-10'} onChange={(e) => handleRadioChange(e, 'experience')} />
            5 - 10 Years
          </label>
          <label className="filter-label">
            <input type="radio" name="exp" value="10-20" checked={filters.experience === '10-20'} onChange={(e) => handleRadioChange(e, 'experience')} />
            10 - 20 Years
          </label>
          <label className="filter-label">
            <input type="radio" name="exp" value="20-" checked={filters.experience === '20-'} onChange={(e) => handleRadioChange(e, 'experience')} />
            20+ Years
          </label>
        </div>
      </div>

      <div className="filter-section">
        <h4>Verification Status</h4>
        <label className="filter-label">
          <input 
            type="checkbox" 
            checked={filters.isVerified || false}
            onChange={(e) => setFilters(prev => ({ ...prev, isVerified: e.target.checked }))}
          />
          Verified Lawyers Only
        </label>
      </div>

      <div className="filter-actions mt-4">
        <Button onClick={onApply} fullWidth className="mb-2">Apply Filters</Button>
        <Button onClick={onClear} fullWidth variant="outline">Clear All</Button>
      </div>
    </Card>
  );
};

export default FilterSidebar;
