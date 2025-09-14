import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

// Table column interface
export interface TableColumn<T> {
  key: keyof T | string;
  header: string;
  sortable?: boolean;
  width?: string;
  render?: (value: any, row: T, index: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
}

// Table props interface
export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  sortable?: boolean;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    onPageChange: (page: number) => void;
  };
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  onRowClick?: (row: T, index: number) => void;
  selectable?: boolean;
  selectedRows?: T[];
  onSelectionChange?: (selectedRows: T[]) => void;
  getRowKey?: (row: T, index: number) => string | number;
}

// Sort direction type
type SortDirection = 'asc' | 'desc' | null;

export function Table<T>({
  data,
  columns,
  sortable = false,
  pagination,
  loading = false,
  emptyMessage = 'No data available',
  className = '',
  onRowClick,
  selectable = false,
  selectedRows = [],
  onSelectionChange,
  getRowKey = (row, index) => index
}: TableProps<T>) {
  const [sortColumn, setSortColumn] = useState<keyof T | string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Handle column sorting
  const handleSort = (columnKey: keyof T | string) => {
    if (!sortable) return;

    if (sortColumn === columnKey) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else if (sortDirection === 'desc') {
        setSortColumn(null);
        setSortDirection(null);
      }
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortColumn || !sortDirection) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortColumn as keyof T];
      const bValue = b[sortColumn as keyof T];

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      let comparison = 0;
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (typeof aValue === 'number' && typeof bValue === 'number') {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [data, sortColumn, sortDirection]);

  // Handle row selection
  const handleRowSelection = (row: T) => {
    if (!selectable || !onSelectionChange) return;

    const isSelected = selectedRows.some(selectedRow => 
      getRowKey(selectedRow, 0) === getRowKey(row, 0)
    );

    if (isSelected) {
      const newSelection = selectedRows.filter(selectedRow => 
        getRowKey(selectedRow, 0) !== getRowKey(row, 0)
      );
      onSelectionChange(newSelection);
    } else {
      onSelectionChange([...selectedRows, row]);
    }
  };

  // Handle select all
  const handleSelectAll = () => {
    if (!selectable || !onSelectionChange) return;

    if (selectedRows.length === sortedData.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange([...sortedData]);
    }
  };

  // Get sort icon
  const getSortIcon = (columnKey: keyof T | string) => {
    if (sortColumn !== columnKey) {
      return <ChevronUp className="h-4 w-4 text-gray-400" />;
    }
    
    if (sortDirection === 'asc') {
      return <ChevronUp className="h-4 w-4 text-blue-600" />;
    }
    
    return <ChevronDown className="h-4 w-4 text-blue-600" />;
  };

  // Loading skeleton
  if (loading) {
    return (
      <div className={`bg-card rounded-lg shadow overflow-hidden ${className}`}>
        <div className="animate-pulse">
          <div className="px-6 py-4 border-b border-border">
            <div className="h-4 bg-muted rounded w-1/4"></div>
          </div>
          {[...Array(5)].map((_, index) => (
            <div key={index} className="px-6 py-4 border-b border-border">
              <div className="flex space-x-4">
                {columns.map((_, colIndex) => (
                  <div key={colIndex} className="h-4 bg-muted rounded w-20"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-card rounded-lg shadow overflow-hidden ${className}`}>
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          {/* Header */}
          <thead className="bg-secondary">
            <tr>
              {/* Selection checkbox */}
              {selectable && (
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedRows.length === sortedData.length && sortedData.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </th>
              )}

              {/* Column headers */}
              {columns.map((column) => (
                <th
                  key={String(column.key)}
                  className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                    column.width ? `w-${column.width}` : ''
                  } ${column.align === 'center' ? 'text-center' : column.align === 'right' ? 'text-right' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => handleSort(column.key)}
                    disabled={!sortable || !column.sortable}
                    className={`group flex items-center space-x-1 ${
                      sortable && column.sortable
                        ? 'hover:text-gray-700 cursor-pointer'
                        : 'cursor-default'
                    }`}
                  >
                    <span>{column.header}</span>
                    {sortable && column.sortable && getSortIcon(column.key)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>

          {/* Body */}
          <tbody className="bg-card divide-y divide-border">
            {sortedData.length === 0 ? (
              <tr>
                <td 
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  className="px-6 py-12 text-center text-gray-500"
                >
                  <div className="flex flex-col items-center">
                    <div className="text-4xl mb-2">📭</div>
                    <p className="text-lg font-medium text-gray-900 mb-1">No data found</p>
                    <p className="text-sm text-gray-500">{emptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              sortedData.map((row, index) => (
                <motion.tr
                  key={getRowKey(row, index)}
                  className={`${
                    onRowClick ? 'cursor-pointer hover:bg-bg-hover' : ''
                  } ${
                    selectable && selectedRows.some(selectedRow => 
                      getRowKey(selectedRow, 0) === getRowKey(row, 0)
                    ) ? 'bg-secondary' : ''
                  }`}
                  onClick={() => onRowClick?.(row, index)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  {/* Selection checkbox */}
                  {selectable && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedRows.some(selectedRow => 
                          getRowKey(selectedRow, 0) === getRowKey(row, 0)
                        )}
                        onChange={() => handleRowSelection(row)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </td>
                  )}

                  {/* Row data */}
                  {columns.map((column) => (
                    <td
                      key={String(column.key)}
                      className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${
                        column.align === 'center' ? 'text-center' : column.align === 'right' ? 'text-right' : ''
                      }`}
                    >
                      {column.render
                        ? column.render(row[column.key as keyof T], row, index)
                        : String(row[column.key as keyof T] || '')
                      }
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="bg-card px-6 py-3 border-t border-border sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center text-sm text-gray-700">
            <span>
              Showing{' '}
              <span className="font-medium">
                {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1}
              </span>
              {' '}to{' '}
              <span className="font-medium">
                {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}
              </span>
              {' '}of{' '}
              <span className="font-medium">{pagination.totalItems}</span>
              {' '}results
            </span>
          </div>

          <div className="flex items-center space-x-2 mt-3 sm:mt-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex items-center space-x-1">
              {[...Array(pagination.totalPages)].map((_, index) => {
                const page = index + 1;
                const isCurrentPage = page === pagination.currentPage;
                const isNearCurrentPage = Math.abs(page - pagination.currentPage) <= 2;

                if (isCurrentPage || isNearCurrentPage || page === 1 || page === pagination.totalPages) {
                  return (
                    <Button
                      key={page}
                      variant={isCurrentPage ? 'primary' : 'outline'}
                      size="sm"
                      onClick={() => pagination.onPageChange(page)}
                      className="min-w-[40px]"
                    >
                      {page}
                    </Button>
                  );
                } else if (page === 2 && pagination.currentPage > 4) {
                  return <span key={page} className="px-2 text-gray-500">...</span>;
                } else if (page === pagination.totalPages - 1 && pagination.currentPage < pagination.totalPages - 3) {
                  return <span key={page} className="px-2 text-gray-500">...</span>;
                }
                return null;
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Table;
