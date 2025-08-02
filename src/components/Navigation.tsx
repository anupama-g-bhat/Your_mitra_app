import { Button } from '@/components/ui/button';
import { Home, TrendingUp } from 'lucide-react';

interface NavigationProps {
  currentPage: 'dashboard' | 'progress';
  onNavigate: (page: 'dashboard' | 'progress') => void;
}

export default function Navigation({ currentPage, onNavigate }: NavigationProps) {
  return (
    <div className="flex bg-muted rounded-xl p-1">
      <Button
        variant={currentPage === 'dashboard' ? 'default' : 'ghost'}
        size="sm"
        className="flex-1 rounded-lg"
        onClick={() => onNavigate('dashboard')}
      >
        <Home className="h-4 w-4 mr-2" />
        Dashboard
      </Button>
      <Button
        variant={currentPage === 'progress' ? 'default' : 'ghost'}
        size="sm"
        className="flex-1 rounded-lg"
        onClick={() => onNavigate('progress')}
      >
        <TrendingUp className="h-4 w-4 mr-2" />
        Progress
      </Button>
    </div>
  );
}