import React from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { FileQuestion } from 'lucide-react';
import Button from '../components/Button';

const NotFound = () => {
  return (
    <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center' }}>
      <EmptyState 
        title="404 - Page Not Found"
        message="The page you are looking for doesn't exist or has been moved."
        icon={<FileQuestion size={64} color="var(--muted-color)" />}
        action={<Link to="/"><Button>Go Home</Button></Link>}
      />
    </div>
  );
};

export default NotFound;
