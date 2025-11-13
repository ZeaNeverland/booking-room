import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

const DatabaseDebug: React.FC = () => {
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const debugDatabase = async () => {
      try {
        setLoading(true);
        setError(null);

        // Check if we can connect to Supabase
        const { data: { user } } = await supabase.auth.getUser();
        console.log("Current user:", user);

        // Debug rooms table
        const roomsResult = await debugTable('rooms');

        // Debug users table
        const usersResult = await debugTable('users');

        // Debug bookings table
        const bookingsResult = await debugTable('bookings');

        setDebugInfo({
          user,
          rooms: roomsResult,
          users: usersResult,
          bookings: bookingsResult
        });
      } catch (err) {
        console.error("Debug error:", err);
        setError(err.message || "Unknown error occurred");
      } finally {
        setLoading(false);
      }
    };

    const debugTable = async (tableName: string) => {
      try {
        // Get table structure
        const { data: sampleRow, error: sampleError } = await supabase
          .from(tableName)
          .select('*')
          .limit(1);

        if (sampleError) {
          throw new Error(`Error fetching sample row from ${tableName}: ${sampleError.message}`);
        }

        // Get row count
        const { count, error: countError } = await supabase
          .from(tableName)
          .select('*', { count: 'exact', head: true });

        if (countError) {
          throw new Error(`Error counting rows in ${tableName}: ${countError.message}`);
        }

        // Get sample data
        const { data: sampleData, error: dataError } = await supabase
          .from(tableName)
          .select('*')
          .limit(5);

        if (dataError) {
          throw new Error(`Error fetching sample data from ${tableName}: ${dataError.message}`);
        }

        return {
          tableStructure: sampleRow && sampleRow.length > 0 ? Object.keys(sampleRow[0]) : [],
          rowCount: count,
          sampleData: sampleData
        };
      } catch (err) {
        return {
          error: err.message
        };
      }
    };

    debugDatabase();
  }, []);

  if (loading) {
    return <div className="p-4">Loading debug information...</div>;
  }

  if (error) {
    return (
      <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
        <h2 className="text-xl font-bold mb-2">Debug Error</h2>
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const renderTableInfo = (tableName: string, tableData: any) => {
    if (tableData.error) {
      return (
        <div className="mb-4 p-3 bg-red-50 rounded">
          <h3 className="text-lg font-semibold text-red-800">{tableName} Table Error</h3>
          <p className="text-red-600">{tableData.error}</p>
        </div>
      );
    }

    return (
      <div className="mb-6 p-4 bg-white rounded shadow">
        <h3 className="text-lg font-semibold mb-2">{tableName} Table</h3>

        <div className="mb-3">
          <h4 className="font-medium">Row Count:</h4>
          <p>{tableData.rowCount} rows</p>
        </div>

        <div className="mb-3">
          <h4 className="font-medium">Columns:</h4>
          <p>{tableData.tableStructure.join(", ")}</p>
        </div>

        <div>
          <h4 className="font-medium">Sample Data:</h4>
          <pre className="bg-gray-100 p-2 rounded overflow-auto max-h-40 text-xs">
            {JSON.stringify(tableData.sampleData, null, 2)}
          </pre>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Database Debug Information</h2>

      <div className="mb-6 p-4 bg-blue-50 rounded">
        <h3 className="text-lg font-semibold mb-2">Authentication Status</h3>
        <pre className="bg-white p-2 rounded overflow-auto">
          {JSON.stringify(debugInfo.user, null, 2)}
        </pre>
      </div>

      {renderTableInfo("Rooms", debugInfo.rooms)}
      {renderTableInfo("Users", debugInfo.users)}
      {renderTableInfo("Bookings", debugInfo.bookings)}

      <div className="mt-6">
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Refresh Debug Info
        </button>
      </div>
    </div>
  );
};

export default DatabaseDebug;