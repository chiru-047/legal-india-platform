import React from 'react';
import classNames from 'classnames';
import Input from './Input';
import { Search } from 'lucide-react';

const SearchBar = ({ placeholder = 'Search...', value, onChange, className = '', onSubmit }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  return (
    <form className={classNames('search-bar', className)} onSubmit={handleSubmit}>
      <Input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="search-input"
      />
      <button type="submit" className="search-btn">
        <Search size={20} />
      </button>
    </form>
  );
};

export default SearchBar;
