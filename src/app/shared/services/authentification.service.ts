import { inject, Injectable } from '@angular/core';
import { User } from '../interfaces/user.interface';
import {deleteDoc,doc,Firestore,getDocs,query,setDoc,updateDoc,where} from '@angular/fire/firestore';
import {
  Auth,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  UserCredential,
} from '@angular/fire/auth';
import { arrayUnion, collection } from 'firebase/firestore';

@Injectable({
  providedIn: 'root',
})

export class AuthentificationService {
  private auth: Auth = inject(Auth);
  private firestore: Firestore = inject(Firestore);

  public currentUid: string | null = null;
  public registrationData: {
    email: string;
    password: string;
    username: string;
  } | null = null;

  constructor() {}

  async prepareRegistration(email: string, password: string, username: string): Promise<void | UserCredential> {
    const usersCollection = collection(this.firestore, 'users');
    const q = query(usersCollection, where('uEmail', '==', email));
    return getDocs(q).then((querySnapshot) => {
      if (!querySnapshot.empty) return Promise.reject('User with this email is found');
      this.registrationData = {
        email,
        password,
        username
      };
      return Promise.resolve();
    });
  }

  async completeRegistration( registrationData: { email: string; password: string; username: string } | null, profilePictureUrl: string ): Promise<UserCredential> {
    if (!registrationData) {
      return Promise.reject('No active registration available');
    }
    const { email, password, username } = registrationData;
    const userCredential = await createUserWithEmailAndPassword(
      this.auth,
      email,
      password
    );
    const uid = userCredential.user.uid;
    const userData: User = {
      uId:            uid,
      uName:          username,
      uEmail:         email,
      uStatus:        false,
      uUserImage:     profilePictureUrl,
      uLastReactions: ['👍', '😊']
    };
    const usersCol    = collection(this.firestore, 'users');
    const userDocRef  = doc(usersCol, uid);
    await setDoc(userDocRef, userData);
    const defaultChannelId = 'R37HigKSSVbvClcwxVs7';
    const channelDocRef    = doc(this.firestore, 'channels', defaultChannelId);
    await updateDoc(channelDocRef, {
      cUserIds: arrayUnion(uid)
    });
    return userCredential;
  }

  async loginWithEmail(email: string, password: string): Promise<void | UserCredential> {
    return signInWithEmailAndPassword(this.auth, email, password)
    .then(async (result) => {
      this.currentUid = result.user.uid;
      const userRef = collection(this.firestore, 'users');
      const userDocRef = doc(userRef, this.currentUid);
      await updateDoc(userDocRef, { uStatus: true });
      return result;
    });
  }

  async loginWithGoogle(): Promise<UserCredential> {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    const result = await signInWithPopup(this.auth, provider);
    this.currentUid = result.user.uid;
    const userData: User = {
      uId:          this.currentUid,
      uName:        result.user.displayName || '–',
      uEmail:       result.user.email || '–',
      uStatus:      true,
      uUserImage:   result.user.photoURL || 'assets/img/profile.png',
      uLastReactions: ['👍', '😊']
    };
    const userDocRef = doc(collection(this.firestore, 'users'), this.currentUid);
    await setDoc(userDocRef, userData, { merge: true });
    const channelRef = doc(this.firestore, 'channels', 'R37HigKSSVbvClcwxVs7');
    await updateDoc(channelRef, { cUserIds: arrayUnion(this.currentUid) });
    return result;
  }

  async loginAsGuest(): Promise<void | UserCredential> {
    return signInAnonymously(this.auth)
    .then(async (result) => {
      this.currentUid = result.user.uid;
      const guestData: User = {
        uId: this.currentUid,
        uName: 'Gast',
        uEmail: '',
        uStatus: true,
        uUserImage: 'assets/img/profile.png',
        uLastReactions: ['👍', '😊']
      };
      const userRef = collection(this.firestore, 'users');
      const userDocRef = doc(userRef, this.currentUid);
      await setDoc(userDocRef, guestData, { merge: true });
      const defaultChannelId = 'R37HigKSSVbvClcwxVs7';
      const channelRef = doc(this.firestore, 'channels', defaultChannelId);
      await updateDoc(channelRef, { cUserIds: arrayUnion(this.currentUid) });
      return result;
    });
  }

  async sendResetPasswordEmail(email: string): Promise<void> {
    const usersCollection = collection(this.firestore, 'users');
    const q = query(usersCollection, where('uEmail', '==', email));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      throw { code: 'auth/user-not-found', message: 'Kein Benutzer mit dieser E-Mail gefunden.' };
    }
    try {
      await sendPasswordResetEmail(this.auth, email);
    } catch (err: any) {
      throw err;
    }
  }

  async confirmResetPassword(oobCode: string, newPassword: string): Promise<void> {
    return confirmPasswordReset(this.auth, oobCode, newPassword);
  }

  async logout(): Promise<void> {
    const uid = this.currentUid;
    const user = this.auth.currentUser; 
    await this.handleAnonymousGuest(user, uid);
    await this.updateUserStatus(uid);
    await this.signOutUser();
  }

  private async handleAnonymousGuest(user: any | null, uid: string | null): Promise<void> {
    if (user?.isAnonymous && uid) {
      const userDocRef = doc(collection(this.firestore, 'users'), uid);
      try {
        await deleteDoc(userDocRef);
        await user.delete();
      } catch (deleteErr) {
        console.warn('Gast-Löschen fehlgeschlagen, weiter mit Sign-Out', deleteErr);
      }
    }
  }

  private async updateUserStatus(uid: string | null): Promise<void> {
    if (!uid) return;    
    const userDoc = doc(collection(this.firestore, 'users'), uid);
    try {
      await updateDoc(userDoc, { uStatus: false });
    } catch (err) {}
  }

  private async signOutUser(): Promise<void> {
    await this.auth.signOut();
    this.currentUid = null;
  }
}

