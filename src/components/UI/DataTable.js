import React from "react";
import Button from "./Button";

/**
 * Reusable component to render a data table.
 * @param {Object} props
 * @param {Array<{key: string, label: string, className?: string, render?: (value: any, row: any) => React.ReactNode}>} props.columns - Defines the table headers and how to display data.
 * @param {Array<Object>} props.data - The data to be displayed in the table rows.
 * @param {Array<{icon: string, label: string, onClick: (row: any) => void}>} [props.actions=[]] - Buttons for each row to perform actions.
 * @param {string} [props.className=''] - Additional CSS classes for the table container.
 */
function DataTable({ columns, data, actions = [], className = "" }) {
  return (
    <div className={`table-container ${className}`}>
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.className}>
                {column.label}
              </th>
            ))}
            {actions.length > 0 && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={row.id || index}>
              {columns.map((column) => (
                <td key={column.key} className={column.className}>
                  {/* Use a custom render function if provided, otherwise show the raw value */}
                  {column.render
                    ? column.render(row[column.key], row)
                    : row[column.key]}
                </td>
              ))}

              {actions.length > 0 && (
                <td>
                  <div className="table-actions">
                    {actions.map((action, actionIndex) => (
                      <Button
                        key={actionIndex}
                        variant="outline"
                        size="sm"
                        onClick={() => action.onClick(row)}
                        title={action.label}
                      >
                        <span className="material-icons">{action.icon}</span>
                      </Button>
                    ))}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
