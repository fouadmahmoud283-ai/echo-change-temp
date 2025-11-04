import { LogframeItem } from '@/hooks/useLogframe';
import { Indicator } from '@/hooks/useIndicators';

export interface TreeNodeDatum {
  name: string;
  attributes?: {
    id: string;
    type: string;
    description?: string | null;
    assumptions?: string | null;
    means_of_verification?: string | null;
    linked_indicator_id?: string | null;
    order_index: number | null;
  };
  children?: TreeNodeDatum[];
}

export const transformToD3TreeData = (logframeItems: LogframeItem[]): TreeNodeDatum[] => {
  // Build a map of items by ID for quick lookup
  const itemMap = new Map<string, LogframeItem>();
  logframeItems.forEach(item => itemMap.set(item.id, item));

  // Find root items (Goals - no parent_id)
  const rootItems = logframeItems.filter(item => 
    item.type === 'Goal' && !item.parent_id
  );

  // Recursive function to build tree structure
  const buildTree = (parentId: string): TreeNodeDatum[] => {
    const children = logframeItems
      .filter(item => item.parent_id === parentId)
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));

    return children.map(child => ({
      name: child.name,
      attributes: {
        id: child.id,
        type: child.type,
        description: child.description,
        assumptions: child.assumptions,
        means_of_verification: child.means_of_verification,
        linked_indicator_id: child.linked_indicator_id,
        order_index: child.order_index,
      },
      children: buildTree(child.id),
    }));
  };

  // Build tree starting from root items
  return rootItems
    .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
    .map(root => ({
      name: root.name,
      attributes: {
        id: root.id,
        type: root.type,
        description: root.description,
        assumptions: root.assumptions,
        means_of_verification: root.means_of_verification,
        linked_indicator_id: root.linked_indicator_id,
        order_index: root.order_index,
      },
      children: buildTree(root.id),
    }));
};

export const calculateProgress = (indicator: Indicator | undefined): number | null => {
  if (!indicator) return null;
  
  const targetValue = typeof indicator.target_value === 'string' 
    ? parseFloat(indicator.target_value) 
    : indicator.target_value;
  
  const actualValue = typeof indicator.actual_value === 'string' 
    ? parseFloat(indicator.actual_value) 
    : indicator.actual_value;
  
  if (!targetValue || targetValue === 0 || isNaN(targetValue)) {
    return null;
  }
  
  if (!actualValue || isNaN(actualValue)) {
    return 0;
  }
  
  const progress = (actualValue / targetValue) * 100;
  return Math.min(Math.round(progress), 100);
};

export const determineStatus = (progress: number | null): 'on_track' | 'at_risk' | 'off_track' | 'not_started' => {
  if (progress === null || progress === 0) return 'not_started';
  if (progress >= 90) return 'on_track';
  if (progress >= 70) return 'at_risk';
  return 'off_track';
};

export const getTypeColor = (type: string): { bg: string; text: string; border: string } => {
  switch (type) {
    case 'Goal':
      return { bg: 'hsl(var(--primary))', text: 'hsl(var(--primary-foreground))', border: 'hsl(var(--primary))' };
    case 'Outcome':
      return { bg: 'hsl(142 71% 45%)', text: 'white', border: 'hsl(142 71% 45%)' };
    case 'Output':
      return { bg: 'hsl(24 70% 50%)', text: 'white', border: 'hsl(24 70% 50%)' };
    case 'Activity':
      return { bg: 'hsl(var(--muted))', text: 'hsl(var(--muted-foreground))', border: 'hsl(var(--border))' };
    default:
      return { bg: 'hsl(var(--secondary))', text: 'hsl(var(--secondary-foreground))', border: 'hsl(var(--border))' };
  }
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'on_track':
      return 'hsl(142 71% 45%)'; // Green
    case 'at_risk':
      return 'hsl(48 96% 53%)'; // Yellow
    case 'off_track':
      return 'hsl(0 84% 60%)'; // Red
    case 'not_started':
      return 'hsl(var(--muted-foreground))'; // Gray
    default:
      return 'hsl(var(--border))';
  }
};

export const getStatusIcon = (status: string): string => {
  switch (status) {
    case 'on_track': return '✅';
    case 'at_risk': return '⚠️';
    case 'off_track': return '❌';
    case 'not_started': return '⏸️';
    default: return '○';
  }
};

export const getTypeIcon = (type: string): string => {
  switch (type) {
    case 'Goal': return '🎯';
    case 'Outcome': return '🎲';
    case 'Output': return '📦';
    case 'Activity': return '⚡';
    default: return '○';
  }
};
