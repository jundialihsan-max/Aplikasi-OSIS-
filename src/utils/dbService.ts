import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { 
  Position, 
  Department, 
  Activity, 
  Report, 
  Minutes, 
  Reward, 
  Punishment, 
  CalendarEvent,
  UserProfile 
} from '../types';

import {
  DEFAULT_POSITIONS,
  DEFAULT_DEPARTMENTS,
  DEFAULT_REWARDS,
  DEFAULT_PUNISHMENTS,
  DEFAULT_EVENTS
} from './seeder';

// Key for local storage fallback
const STORAGE_PREFIX = 'osis_ubk_';

// Check if user is signed in to Firebase Auth
function isFirebaseActive(): boolean {
  return auth.currentUser !== null && !localStorage.getItem('osis_local_mode_active');
}

// LocalStorage helpers
const localDb = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const stored = localStorage.getItem(STORAGE_PREFIX + key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.error('Error saving to localStorage', e);
    }
  }
};

export const dbService = {
  // Check if current state has any data, if not we can suggest seeding
  async isEmpty(): Promise<boolean> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'positions'));
        const snap = await getDocs(q);
        return snap.empty;
      } catch (e) {
        console.error('Firebase read error, checking local:', e);
        return localDb.get<Position[]>('positions', []).length === 0;
      }
    } else {
      return localDb.get<Position[]>('positions', []).length === 0;
    }
  },

  // Seed default template data
  async seedTemplateData(): Promise<void> {
    if (isFirebaseActive()) {
      try {
        // Seed positions
        for (const pos of DEFAULT_POSITIONS) {
          await setDoc(doc(db, 'positions', pos.id), pos);
        }
        // Seed departments
        for (const dept of DEFAULT_DEPARTMENTS) {
          await setDoc(doc(db, 'departments', dept.id), dept);
        }
        // Seed rewards
        for (const reward of DEFAULT_REWARDS) {
          await setDoc(doc(db, 'rewards', reward.id), reward);
        }
        // Seed punishments
        for (const pun of DEFAULT_PUNISHMENTS) {
          await setDoc(doc(db, 'punishments', pun.id), pun);
        }
        // Seed calendar events
        for (const ev of DEFAULT_EVENTS) {
          await setDoc(doc(db, 'events', ev.id), ev);
        }
        console.log('Firebase seeded successfully!');
      } catch (e) {
        console.error('Failed to seed Firebase, seeding locally:', e);
        this.seedLocally();
      }
    } else {
      this.seedLocally();
    }
  },

  seedLocally(): void {
    localDb.set<Position[]>('positions', DEFAULT_POSITIONS);
    localDb.set<Department[]>('departments', DEFAULT_DEPARTMENTS);
    localDb.set<Reward[]>('rewards', DEFAULT_REWARDS);
    localDb.set<Punishment[]>('punishments', DEFAULT_PUNISHMENTS);
    localDb.set<CalendarEvent[]>('events', DEFAULT_EVENTS);
    localDb.set<Minutes[]>('minutes', []);
    localDb.set<Activity[]>('activities', []);
    localDb.set<Report[]>('reports', []);
    console.log('Local storage seeded successfully!');
  },

  // Positions (Jabatan)
  async getPositions(): Promise<Position[]> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'positions'), orderBy('order'));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Position));
        // Cache locally for offline availability
        localDb.set<Position[]>('positions', list);
        return list;
      } catch (e) {
        console.error('Firebase read positions failed, fallback to local:', e);
        return localDb.get<Position[]>('positions', []);
      }
    }
    return localDb.get<Position[]>('positions', []).sort((a, b) => a.order - b.order);
  },

  async savePosition(position: Position): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await setDoc(doc(db, 'positions', position.id), position);
      } catch (e) {
        console.error('Firebase write position failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Position[]>('positions', []);
    const existsIdx = current.findIndex(p => p.id === position.id);
    if (existsIdx >= 0) {
      current[existsIdx] = position;
    } else {
      current.push(position);
    }
    localDb.set<Position[]>('positions', current);
  },

  async deletePosition(id: string): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await deleteDoc(doc(db, 'positions', id));
      } catch (e) {
        console.error('Firebase delete position failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Position[]>('positions', []);
    localDb.set<Position[]>('positions', current.filter(p => p.id !== id));
  },

  // Departments (Qism)
  async getDepartments(): Promise<Department[]> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'departments'), orderBy('order'));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Department));
        localDb.set<Department[]>('departments', list);
        return list;
      } catch (e) {
        console.error('Firebase read departments failed, fallback to local:', e);
        return localDb.get<Department[]>('departments', []);
      }
    }
    return localDb.get<Department[]>('departments', []).sort((a, b) => a.order - b.order);
  },

  async saveDepartment(dept: Department): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await setDoc(doc(db, 'departments', dept.id), dept);
      } catch (e) {
        console.error('Firebase write department failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Department[]>('departments', []);
    const existsIdx = current.findIndex(d => d.id === dept.id);
    if (existsIdx >= 0) {
      current[existsIdx] = dept;
    } else {
      current.push(dept);
    }
    localDb.set<Department[]>('departments', current);
  },

  async deleteDepartment(id: string): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await deleteDoc(doc(db, 'departments', id));
      } catch (e) {
        console.error('Firebase delete department failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Department[]>('departments', []);
    localDb.set<Department[]>('departments', current.filter(d => d.id !== id));
  },

  // Activities
  async getActivities(): Promise<Activity[]> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'activities'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Activity));
        localDb.set<Activity[]>('activities', list);
        return list;
      } catch (e) {
        console.error('Firebase read activities failed, fallback to local:', e);
        return localDb.get<Activity[]>('activities', []);
      }
    }
    return localDb.get<Activity[]>('activities', []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async saveActivity(activity: Activity): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await setDoc(doc(db, 'activities', activity.id), activity);
      } catch (e) {
        console.error('Firebase write activity failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Activity[]>('activities', []);
    const existsIdx = current.findIndex(a => a.id === activity.id);
    if (existsIdx >= 0) {
      current[existsIdx] = activity;
    } else {
      current.push(activity);
    }
    localDb.set<Activity[]>('activities', current);
  },

  async deleteActivity(id: string): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await deleteDoc(doc(db, 'activities', id));
      } catch (e) {
        console.error('Firebase delete activity failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Activity[]>('activities', []);
    localDb.set<Activity[]>('activities', current.filter(a => a.id !== id));
  },

  // Reports
  async getReports(): Promise<Report[]> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Report));
        localDb.set<Report[]>('reports', list);
        return list;
      } catch (e) {
        console.error('Firebase read reports failed, fallback to local:', e);
        return localDb.get<Report[]>('reports', []);
      }
    }
    return localDb.get<Report[]>('reports', []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async saveReport(report: Report): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await setDoc(doc(db, 'reports', report.id), report);
      } catch (e) {
        console.error('Firebase write report failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Report[]>('reports', []);
    const existsIdx = current.findIndex(r => r.id === report.id);
    if (existsIdx >= 0) {
      current[existsIdx] = report;
    } else {
      current.push(report);
    }
    localDb.set<Report[]>('reports', current);
  },

  async deleteReport(id: string): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await deleteDoc(doc(db, 'reports', id));
      } catch (e) {
        console.error('Firebase delete report failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Report[]>('reports', []);
    localDb.set<Report[]>('reports', current.filter(r => r.id !== id));
  },

  // Minutes (Notulensi)
  async getMinutes(): Promise<Minutes[]> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'minutes'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Minutes));
        localDb.set<Minutes[]>('minutes', list);
        return list;
      } catch (e) {
        console.error('Firebase read minutes failed, fallback to local:', e);
        return localDb.get<Minutes[]>('minutes', []);
      }
    }
    return localDb.get<Minutes[]>('minutes', []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async saveMinutes(minutes: Minutes): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await setDoc(doc(db, 'minutes', minutes.id), minutes);
      } catch (e) {
        console.error('Firebase write minutes failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Minutes[]>('minutes', []);
    const existsIdx = current.findIndex(m => m.id === minutes.id);
    if (existsIdx >= 0) {
      current[existsIdx] = minutes;
    } else {
      current.push(minutes);
    }
    localDb.set<Minutes[]>('minutes', current);
  },

  async deleteMinutes(id: string): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await deleteDoc(doc(db, 'minutes', id));
      } catch (e) {
        console.error('Firebase delete minutes failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Minutes[]>('minutes', []);
    localDb.set<Minutes[]>('minutes', current.filter(m => m.id !== id));
  },

  // Rewards
  async getRewards(): Promise<Reward[]> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'rewards'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Reward));
        localDb.set<Reward[]>('rewards', list);
        return list;
      } catch (e) {
        console.error('Firebase read rewards failed, fallback to local:', e);
        return localDb.get<Reward[]>('rewards', []);
      }
    }
    return localDb.get<Reward[]>('rewards', []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async saveReward(reward: Reward): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await setDoc(doc(db, 'rewards', reward.id), reward);
      } catch (e) {
        console.error('Firebase write reward failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Reward[]>('rewards', []);
    const existsIdx = current.findIndex(r => r.id === reward.id);
    if (existsIdx >= 0) {
      current[existsIdx] = reward;
    } else {
      current.push(reward);
    }
    localDb.set<Reward[]>('rewards', current);
  },

  async deleteReward(id: string): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await deleteDoc(doc(db, 'rewards', id));
      } catch (e) {
        console.error('Firebase delete reward failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Reward[]>('rewards', []);
    localDb.set<Reward[]>('rewards', current.filter(r => r.id !== id));
  },

  // Punishments
  async getPunishments(): Promise<Punishment[]> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'punishments'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Punishment));
        localDb.set<Punishment[]>('punishments', list);
        return list;
      } catch (e) {
        console.error('Firebase read punishments failed, fallback to local:', e);
        return localDb.get<Punishment[]>('punishments', []);
      }
    }
    return localDb.get<Punishment[]>('punishments', []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async savePunishment(punishment: Punishment): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await setDoc(doc(db, 'punishments', punishment.id), punishment);
      } catch (e) {
        console.error('Firebase write punishment failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Punishment[]>('punishments', []);
    const existsIdx = current.findIndex(p => p.id === punishment.id);
    if (existsIdx >= 0) {
      current[existsIdx] = punishment;
    } else {
      current.push(punishment);
    }
    localDb.set<Punishment[]>('punishments', current);
  },

  async deletePunishment(id: string): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await deleteDoc(doc(db, 'punishments', id));
      } catch (e) {
        console.error('Firebase delete punishment failed:', e);
        throw e;
      }
    }
    const current = localDb.get<Punishment[]>('punishments', []);
    localDb.set<Punishment[]>('punishments', current.filter(p => p.id !== id));
  },

  // Calendar Events
  async getCalendarEvents(): Promise<CalendarEvent[]> {
    if (isFirebaseActive()) {
      try {
        const q = query(collection(db, 'events'), orderBy('date'));
        const snap = await getDocs(q);
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as CalendarEvent));
        localDb.set<CalendarEvent[]>('events', list);
        return list;
      } catch (e) {
        console.error('Firebase read calendar events failed, fallback to local:', e);
        return localDb.get<CalendarEvent[]>('events', []);
      }
    }
    return localDb.get<CalendarEvent[]>('events', []).sort((a, b) => a.date.localeCompare(b.date));
  },

  async saveCalendarEvent(event: CalendarEvent): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await setDoc(doc(db, 'events', event.id), event);
      } catch (e) {
        console.error('Firebase write event failed:', e);
        throw e;
      }
    }
    const current = localDb.get<CalendarEvent[]>('events', []);
    const existsIdx = current.findIndex(e => e.id === event.id);
    if (existsIdx >= 0) {
      current[existsIdx] = event;
    } else {
      current.push(event);
    }
    localDb.set<CalendarEvent[]>('events', current);
  },

  async deleteCalendarEvent(id: string): Promise<void> {
    if (isFirebaseActive()) {
      try {
        await deleteDoc(doc(db, 'events', id));
      } catch (e) {
        console.error('Firebase delete event failed:', e);
        throw e;
      }
    }
    const current = localDb.get<CalendarEvent[]>('events', []);
    localDb.set<CalendarEvent[]>('events', current.filter(e => e.id !== id));
  },

  // Wipe data (for resetting database back to zero)
  async wipeAllData(): Promise<void> {
    if (isFirebaseActive()) {
      try {
        // Since we are doing a client-only delete for simplicity, 
        // we can delete locally cached items and clean up local collections.
        // In real firestore, deleting collection requires cloud functions or batch deletion.
        // For security rules & robust execution, we can delete known IDs.
        const positions = await this.getPositions();
        for (const p of positions) await this.deletePosition(p.id);

        const departments = await this.getDepartments();
        for (const d of departments) await this.deleteDepartment(d.id);

        const events = await this.getCalendarEvents();
        for (const e of events) await this.deleteCalendarEvent(e.id);

        const rewards = await this.getRewards();
        for (const r of rewards) await this.deleteReward(r.id);

        const punishments = await this.getPunishments();
        for (const p of punishments) await this.deletePunishment(p.id);

        const minutes = await this.getMinutes();
        for (const m of minutes) await this.deleteMinutes(m.id);

        const activities = await this.getActivities();
        for (const a of activities) await this.deleteActivity(a.id);

        const reports = await this.getReports();
        for (const r of reports) await this.deleteReport(r.id);
      } catch (err) {
        console.error("Error wiping firebase:", err);
      }
    }
    
    // Wipe local storage
    localDb.set('positions', []);
    localDb.set('departments', []);
    localDb.set('rewards', []);
    localDb.set('punishments', []);
    localDb.set('events', []);
    localDb.set('minutes', []);
    localDb.set('activities', []);
    localDb.set('reports', []);
  }
};
