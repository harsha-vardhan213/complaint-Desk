import { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios";
import { toast } from "react-toastify";

const ComplaintContext = createContext(null);

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState([]);
  const [currentComplaint, setCurrentComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchComplaints = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get("/complaints", { params });
      setComplaints(data.data);
      setPagination({ page: data.page, pages: data.pages, total: data.total });
      return data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load complaints");
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchComplaintById = useCallback(async (id) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/complaints/${id}`);
      setCurrentComplaint(data.data);
      return data.data;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load complaint");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createComplaint = useCallback(async (payload) => {
    try {
      const { data } = await api.post("/complaints", payload);
      toast.success("Complaint submitted successfully!");
      setComplaints((prev) => [data.data, ...prev]);
      return { success: true, data: data.data };
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit complaint");
      return { success: false };
    }
  }, []);

  const updateStatus = useCallback(async (id, status) => {
    try {
      const { data } = await api.put(`/complaints/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      setCurrentComplaint(data.data);
      return { success: true };
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
      return { success: false };
    }
  }, []);

  const sendMessage = useCallback(async (id, text) => {
    try {
      const { data } = await api.post(`/complaints/${id}/messages`, { text });
      setCurrentComplaint((prev) => (prev ? { ...prev, messages: data.data } : prev));
      return { success: true };
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send message");
      return { success: false };
    }
  }, []);

  const deleteComplaint = useCallback(async (id) => {
    try {
      await api.delete(`/complaints/${id}`);
      toast.success("Complaint deleted");
      setComplaints((prev) => prev.filter((c) => c._id !== id));
      return { success: true };
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete complaint");
      return { success: false };
    }
  }, []);

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        currentComplaint,
        loading,
        pagination,
        fetchComplaints,
        fetchComplaintById,
        createComplaint,
        updateStatus,
        sendMessage,
        deleteComplaint,
      }}
    >
      {children}
    </ComplaintContext.Provider>
  );
};

export const useComplaints = () => {
  const ctx = useContext(ComplaintContext);
  if (!ctx) throw new Error("useComplaints must be used within ComplaintProvider");
  return ctx;
};
