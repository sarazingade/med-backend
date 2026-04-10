"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";

const AppContext = createContext();

export function AppProvider({ children }) {
  const isInitialLoad = useRef(true);

  // 👤 USER
  const [user, setUser] = useState(null);

  // 📸 PROFILE PICTURE
  const [profilePic, setProfilePic] = useState("");

  // 🌍 LANGUAGE
  const [language, setLanguage] = useState("en");

  // 💊 CORE
  const [medicines, setMedicines] = useState([]);
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [reminders, setReminders] = useState([]);

  // 💳 BILLING
  const [bills, setBills] = useState([]);

  // 📅 APPOINTMENTS
  const [appointments, setAppointments] = useState([]);

  // 👶 BABY CARE
  const [babyCare, setBabyCare] = useState([]);

  // 👥 PATIENTS (For Doctor List)
  const [patients, setPatients] = useState([]);

  // 🔐 ACCESS
  const [accessRequests, setAccessRequests] = useState([]);

  // 🛡️ INSURANCE
  const [insurance, setInsurance] = useState([]);

  /* 🔄 INITIAL MOUNT: ONLY LOAD USER */
  useEffect(() => {
    try {
      const medtechUser = localStorage.getItem("medtechUser");
      if (medtechUser) {
        const parsed = JSON.parse(medtechUser);
        setUser(parsed);
        if (parsed.profilePic) {
          setProfilePic(parsed.profilePic);
        }
      }
    } catch (error) {
      console.error("❌ Load user error:", error);
    }
  }, []);

  /* 🔄 LOAD DATA ON USER CHANGE */
  useEffect(() => {
    isInitialLoad.current = true;
    const loadData = async () => {
      if (!user?.email && !user?.patientId && !user?.id) return;

      try {
        const pId = user.patientId;
        const dId = user.id || user._id;
        const isDoc = user.role === "doctor";

        const [
          resRecords,
          resAppointments,
          resBilling,
          resInsurance,
          resMedicines,
          resPrescriptions,
          resReminders,
          resUserData,
          resAccess
        ] = await Promise.all([
          fetch(`/api/records?patientId=${pId}`),
          fetch(isDoc ? `/api/appointments?doctorId=${dId}` : `/api/appointments?patientId=${pId}`),
          fetch(`/api/billing?patientId=${pId}`),
          fetch(`/api/insurance?patientId=${pId}`),
          fetch(`/api/medicines?patientId=${pId}`),
          fetch(`/api/prescriptions?patientId=${pId}`),
          fetch(`/api/reminders?patientId=${pId}`),
          fetch(`/api/userdata?email=${user.email}`),
          fetch(isDoc ? `/api/access-requests?doctorId=${dId}` : `/api/access-requests?patientId=${pId}`)
        ]);

        const [
          dataRecords,
          dataAppointments,
          dataBilling,
          dataInsurance,
          dataMedicines,
          dataPrescriptions,
          dataReminders,
          dataUserData,
          dataAccess
        ] = await Promise.all([
          resRecords.ok ? resRecords.json() : [],
          resAppointments.ok ? resAppointments.json() : [],
          resBilling.ok ? resBilling.json() : [],
          resInsurance.ok ? resInsurance.json() : [],
          resMedicines.ok ? resMedicines.json() : [],
          resPrescriptions.ok ? resPrescriptions.json() : [],
          resReminders.ok ? resReminders.json() : [],
          resUserData.ok ? resUserData.json() : { payload: {} },
          resAccess.ok ? resAccess.json() : []
        ]);

        setRecords(Array.isArray(dataRecords) ? dataRecords : []);
        setAppointments(Array.isArray(dataAppointments) ? dataAppointments : []);
        setBills(Array.isArray(dataBilling) ? dataBilling : []);
        setInsurance(Array.isArray(dataInsurance) ? dataInsurance : []);
        setMedicines(Array.isArray(dataMedicines) ? dataMedicines : []);
        setPrescriptions(Array.isArray(dataPrescriptions) ? dataPrescriptions : []);
        setReminders(Array.isArray(dataReminders) ? dataReminders : []);
        setAccessRequests(Array.isArray(dataAccess) ? dataAccess : []);

        const payload = dataUserData?.payload || {};
        setLanguage(payload.language || "en");
        setPatients(payload.patients || []);

        // 📸 Load profile picture
        try {
          const uid = user.id || user._id;
          if (uid) {
            const resPic = await fetch(`/api/profile-picture?id=${uid}`);
            if (resPic.ok) {
              const picData = await resPic.json();
              if (picData.profilePic) {
                setProfilePic(picData.profilePic);
              }
            }
          }
        } catch (picErr) {
          console.error("❌ Load profile pic error:", picErr);
        }

      } catch (error) {
        console.error("❌ Load data error:", error);
      } finally {
        setTimeout(() => { isInitialLoad.current = false; }, 200);
      }
    };
    loadData();
  }, [user?.email, user?.patientId, user?.id]);

  /* 💾 SAVE SETTINGS */
  useEffect(() => {
    if (isInitialLoad.current) return;

    try {
      const settingsToSave = { language, patients };

      if (user?.email) {
        fetch('/api/userdata', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: user.email, payload: settingsToSave })
        }).catch(console.error);
      }

      const storageKey = user?.email ? `medivaultSettings_${user.email}` : "medivaultSettings";
      localStorage.setItem(storageKey, JSON.stringify(settingsToSave));
    } catch (error) {
      console.error("❌ Save settings error:", error);
    }
  }, [language, patients, user?.email]);

  /* 🔥 REAL-TIME SYNC */
  useEffect(() => {
    const syncData = (e) => {
      if (e.key === "medtechUser") {
        try {
          const updatedUser = e.newValue ? JSON.parse(e.newValue) : null;
          setUser(updatedUser);
        } catch (err) {
          console.error("❌ User sync error:", err);
        }
      }
    };
    window.addEventListener("storage", syncData);
    return () => window.removeEventListener("storage", syncData);
  }, []);

  /* 📁 MEDICAL RECORDS ACTIONS */
  const addRecordAction = async (recordData) => {
    const res = await fetch("/api/records", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...recordData, patientId: user.patientId })
    });
    if (res.ok) {
      const saved = await res.json();
      setRecords(prev => [saved, ...prev]);
      return saved;
    }
  };

  const deleteRecordAction = async (id) => {
    const res = await fetch(`/api/records?id=${id}`, { method: "DELETE" });
    if (res.ok) setRecords(prev => prev.filter(r => r._id !== id));
  };

  /* 📅 APPOINTMENT ACTIONS */
  const addAppointmentAction = async (data) => {
    const res = await fetch("/api/appointments", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        patientId: data.patientId || user.patientId,
        doctorId: data.doctorId || user.id || user._id
      })
    });
    if (res.ok) {
      const saved = await res.json();
      setAppointments(prev => [...prev, saved]);
      return saved;
    }
  };

  const updateAppointmentAction = async (id, status) => {
    const res = await fetch("/api/appointments", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status })
    });
    if (res.ok) {
      const updated = await res.json();
      setAppointments(prev => prev.map(a => a._id === id ? updated : a));
    }
  };

  /* 🛡️ INSURANCE ACTIONS */
  const addInsuranceAction = async (data) => {
    const res = await fetch("/api/insurance", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, patientId: user.patientId })
    });
    if (res.ok) {
      const saved = await res.json();
      setInsurance(prev => [...prev, saved]);
      return saved;
    }
  };

  const updateInsuranceAction = async (id, claims) => {
    const res = await fetch("/api/insurance", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, claims })
    });
    if (res.ok) {
      const updated = await res.json();
      setInsurance(prev => prev.map(p => p._id === id ? updated : p));
    }
  };

  /* 💳 BILLING ACTIONS */
  const addBillAction = async (data) => {
    const res = await fetch("/api/billing", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, patientId: user.patientId, status: "unpaid" })
    });
    if (res.ok) {
      const saved = await res.json();
      setBills(prev => [saved, ...prev]);
      return saved;
    }
  };

  const payBillAction = async (id) => {
    const res = await fetch("/api/billing", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "paid" })
    });
    if (res.ok) {
      const updated = await res.json();
      setBills(prev => prev.map(b => b._id === id ? updated : b));
      return updated;
    }
  };

  const updateBillAction = async (id, claimStatus) => {
    const res = await fetch("/api/billing", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, claimStatus })
    });
    if (res.ok) {
      const updated = await res.json();
      setBills(prev => prev.map(b => b._id === id ? updated : b));
    }
  };

  /* 💊 MEDICINE ACTIONS */
  const addMedicineAction = async (data) => {
    const res = await fetch("/api/medicines", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, patientId: user.patientId })
    });
    if (res.ok) {
      const saved = await res.json();
      setMedicines(prev => [...prev, saved]);
      return saved;
    }
  };

  // ✅ NEW: Update medicine (e.g. mark taken/pending)
  const updateMedicineAction = async (id, updates) => {
    // Optimistically update local state immediately
    setMedicines(prev => prev.map(m => m._id === id ? { ...m, ...updates } : m));

    try {
      const res = await fetch("/api/medicines", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates })
      });
      if (res.ok) {
        const updated = await res.json();
        // Sync with server response
        setMedicines(prev => prev.map(m => m._id === id ? updated : m));
        return updated;
      } else {
        // Revert optimistic update on failure
        setMedicines(prev => prev.map(m => m._id === id ? { ...m, ...Object.fromEntries(Object.keys(updates).map(k => [k, !updates[k]])) } : m));
        throw new Error("Failed to update medicine");
      }
    } catch (err) {
      console.error("❌ updateMedicineAction error:", err);
      throw err;
    }
  };

  const deleteMedicineAction = async (id) => {
    const res = await fetch(`/api/medicines?id=${id}`, { method: "DELETE" });
    if (res.ok) setMedicines(prev => prev.filter(m => m._id !== id));
  };

  /* ⏰ REMINDER ACTIONS */
  const addReminderAction = async (data) => {
    const res = await fetch("/api/reminders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, patientId: user.patientId })
    });
    if (res.ok) {
      const saved = await res.json();
      setReminders(prev => [...prev, saved]);
      return saved;
    }
  };

  const updateReminderAction = async (id, updateData) => {
    const res = await fetch("/api/reminders", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updateData })
    });
    if (res.ok) {
      const updated = await res.json();
      setReminders(prev => prev.map(r => r._id === id ? updated : r));
    }
  };

  const deleteReminderAction = async (id) => {
    const res = await fetch(`/api/reminders?id=${id}`, { method: "DELETE" });
    if (res.ok) setReminders(prev => prev.filter(r => r._id !== id));
  };

  /* 👶 BABY CARE ACTIONS */
  const fetchBabies = async (userId) => {
    try {
      const res = await fetch(`/api/baby?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setBabyCare(data.filter(Boolean));
      }
    } catch (err) {
      console.error("❌ Fetch babies error:", err);
    }
  };

  const addBabyAction = async (babyData) => {
    try {
      const res = await fetch("/api/baby", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(babyData),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to add baby");
      setBabyCare((prev) => [result, ...prev]);
      return result;
    } catch (err) {
      console.error("❌ Add baby error:", err);
      throw err;
    }
  };

  const updateBabyAction = async (babyId, updateData) => {
    try {
      setBabyCare((prev) => prev.map((b) => (b?._id === babyId ? { ...b, ...updateData } : b)));
      const res = await fetch(`/api/baby/${babyId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      });
      if (res.ok) {
        const updated = await res.json();
        const serverDoc = updated?._id ? updated : (updated?.updatedBaby || updated?.baby || updated?.data);
        if (serverDoc && serverDoc._id) {
          setBabyCare((prev) => prev.map((b) => (b?._id === babyId ? serverDoc : b)));
          return serverDoc;
        }
      }
    } catch (err) {
      console.error("❌ Update baby error:", err);
    }
  };

  const deleteBabyAction = async (babyId) => {
    try {
      const res = await fetch(`/api/baby/${babyId}`, { method: "DELETE" });
      if (res.ok) {
        setBabyCare((prev) => prev.filter((b) => b?._id !== babyId));
      }
    } catch (err) {
      console.error("❌ Delete baby error:", err);
    }
  };

  /* 💳 INSURANCE CALCULATION */
  const calculateInsuranceCoverage = (billAmount, policy) => {
    if (!policy) return { covered: 0, payable: billAmount };
    const covered = Math.floor(billAmount * 0.8);
    const payable = billAmount - covered;
    return { covered, payable };
  };

  /* 🔄 FETCH BABIES ON LOGIN */
  useEffect(() => {
    if (user?.email) {
      fetchBabies(user.email);
    }
  }, [user?.email]);

  /* 🔗 CROSS-ROLE DATA SYNC */
  const getPatientData = async (patientId) => {
    try {
      const res = await fetch(`/api/userdata?patientId=${patientId}`);
      if (res.ok) {
        const data = await res.json();
        return data?.payload || null;
      }
    } catch (err) {
      console.error("❌ getPatientData error:", err);
    }
    return null;
  };

  const updatePatientData = async (patientId, key, newItems) => {
    try {
      const currentPayload = await getPatientData(patientId) || {};
      currentPayload[key] = newItems;
      await fetch('/api/userdata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, payload: currentPayload })
      });
      return true;
    } catch (err) {
      console.error("❌ updatePatientData error:", err);
      return false;
    }
  };

  /* 🔐 CLINICAL ACCESS ACTIONS */
  const requestAccessAction = async (patientId, patientName) => {
    try {
      const res = await fetch("/api/access-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          patientName,
          doctorId: user.id || user._id,
          doctorName: user.name,
          status: "pending"
        })
      });
      if (res.ok) {
        const saved = await res.json();
        setAccessRequests(prev => {
          const exists = prev.find(r => r._id === saved._id);
          if (exists) return prev;
          return [saved, ...prev];
        });
        return true;
      }
    } catch (err) {
      console.error("❌ requestAccessAction error:", err);
      return false;
    }
  };

  const updateAccessRequestAction = async (id, status) => {
    try {
      const res = await fetch("/api/access-requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });
      if (res.ok) {
        const updated = await res.json();
        setAccessRequests(prev => prev.map(r => r._id === id ? updated : r));
        return true;
      }
    } catch (err) {
      console.error("❌ updateAccessRequestAction error:", err);
      return false;
    }
  };

  /* 📸 PROFILE PICTURE ACTIONS */
  const updateProfilePicAction = async (base64) => {
    try {
      const uid = user?.id || user?._id;
      if (!uid) return false;

      const res = await fetch("/api/profile-picture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: uid,
          role: user.role,
          profilePic: base64
        })
      });

      if (res.ok) {
        const data = await res.json();
        setProfilePic(data.profilePic);
        // Also update localStorage
        const storedUser = JSON.parse(localStorage.getItem("medtechUser") || "{}");
        storedUser.profilePic = data.profilePic;
        localStorage.setItem("medtechUser", JSON.stringify(storedUser));
        return true;
      }
      return false;
    } catch (err) {
      console.error("❌ updateProfilePic error:", err);
      return false;
    }
  };

  const removeProfilePicAction = async () => {
    try {
      const uid = user?.id || user?._id;
      if (!uid) return false;

      const res = await fetch(`/api/profile-picture?id=${uid}&role=${user.role}`, { method: "DELETE" });
      if (res.ok) {
        setProfilePic("");
        const storedUser = JSON.parse(localStorage.getItem("medtechUser") || "{}");
        storedUser.profilePic = "";
        localStorage.setItem("medtechUser", JSON.stringify(storedUser));
        return true;
      }
      return false;
    } catch (err) {
      console.error("❌ removeProfilePic error:", err);
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        user, setUser,
        language, setLanguage,
        records, addRecordAction, deleteRecordAction,
        prescriptions,
        appointments, setAppointments, addAppointmentAction, updateAppointmentAction,
        babyCare, setBabyCare, fetchBabies, addBabyAction, updateBabyAction, deleteBabyAction,
        patients, setPatients,
        accessRequests, setAccessRequests, updateAccessRequestAction, requestAccessAction,
        insurance, setInsurance, addInsuranceAction, updateInsuranceAction,
        medicines, setMedicines, addMedicineAction, updateMedicineAction, deleteMedicineAction,
        reminders, setReminders, addReminderAction, updateReminderAction, deleteReminderAction,
        bills, setBills, addBillAction, updateBillAction, payBillAction, calculateInsuranceCoverage,
        getPatientData, updatePatientData,
        profilePic, setProfilePic, updateProfilePicAction, removeProfilePicAction,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}