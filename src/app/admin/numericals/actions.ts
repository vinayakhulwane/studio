
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { NumericalProblemSchema } from '@/lib/validators';
import { numericalProblems, numericalProblemVersions } from '@/lib/numericals-data';
import type { NumericalProblem, NumericalProblemVersion, User } from '@/lib/types';
import { users } from '@/lib/data'; // Assuming users are here to check roles

// This is a simplified permission check. A real app would use a more robust system.
const checkPermissions = (userId: string, action: 'create' | 'update' | 'delete' | 'import', problem?: NumericalProblem) => {
    const user = users.find(u => u.id === userId);
    if (!user) throw new Error('User not found.');

    if (user.role === 'superadmin') return true;
    
    if (action === 'create' || action === 'import') {
        if (['admin', 'instructor'].includes(user.role)) return true;
        throw new Error('You do not have permission to create or import numerical problems.');
    }

    if (!problem) throw new Error('Problem not found for permission check.');

    // If problem is protected, only superadmin can modify/delete.
    if (problem.protected) {
        throw new Error('This problem is protected and can only be modified by a superadmin.');
    }

    if (action === 'update' || action === 'delete') {
        if (user.role === 'admin') return true;
        if (user.role === 'instructor' && problem.ownerId === userId) return true;
    }
    
    throw new Error('You do not have permission to perform this action.');
};


const createVersion = (problem: NumericalProblem, editorId: string, summary: string) => {
    // This is a mock implementation. In a real app, this would save to a database.
    const newVersion: NumericalProblemVersion = {
        id: `ver-${Date.now()}`,
        numericalId: problem.id,
        versionNumber: (numericalProblemVersions.filter(v => v.numericalId === problem.id).length) + 1,
        data: JSON.parse(JSON.stringify(problem)), // Deep copy
        editorId: editorId,
        createdAt: new Date().toISOString(),
        changeSummary: summary,
    };
    numericalProblemVersions.push(newVersion);
};

export async function importNumerical(jsonContent: string, userId: string, currentProblems: NumericalProblem[]) {
    try {
        checkPermissions(userId, 'import');
        const parsedData = JSON.parse(jsonContent);

        // Ensure ownerId is set correctly, ignoring what's in the file
        parsedData.ownerId = userId;
        // Set status to Draft by default for all imports
        parsedData.status = 'Draft';
        
        const validation = NumericalProblemSchema.safeParse(parsedData);
        if (!validation.success) {
            console.error("Validation failed:", validation.error.flatten());
            return { success: false, errors: validation.error.flatten() };
        }

        const user = users.find(u => u.id === userId);
        if (validation.data.protected && user?.role !== 'superadmin') {
            throw new Error('Only superadmins can import problems as protected.');
        }

        const nextProblemCode = (Math.max(0, ...currentProblems.map(p => p.problemCode || 0))) + 1;

        const newProblem: NumericalProblem = {
            ...validation.data,
            id: `num-${Date.now()}`,
            problemCode: nextProblemCode,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        // This action no longer mutates server state directly.
        // It returns the object to be added to the client-side state.

        revalidatePath('/admin/numericals');
        return { success: true, problem: newProblem };

    } catch (error: any) {
        console.error("Import error:", error.message);
        return { success: false, errors: { form: [error.message] } };
    }
}


export async function createNumerical(problemData: Omit<NumericalProblem, 'id' | 'problemCode' | 'createdAt' | 'updatedAt'>, userId: string, currentProblems: NumericalProblem[]) {
  try {
    checkPermissions(userId, 'create');
    
    const validation = NumericalProblemSchema.safeParse(problemData);
    
    if (!validation.success) {
      console.error("Validation failed:", validation.error.flatten());
      return { success: false, errors: validation.error.flatten() };
    }
    
    const user = users.find(u => u.id === userId);
    if (validation.data.protected && user?.role !== 'superadmin') {
        throw new Error('Only superadmins can create protected problems.');
    }

    const nextProblemCode = (Math.max(0, ...currentProblems.map(p => p.problemCode || 0))) + 1;
    
    const newProblem: NumericalProblem = {
        ...validation.data,
        id: `num-${Date.now()}`,
        problemCode: nextProblemCode,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    // In a real app, you would save `newProblem` to the database here.
    // createVersion(newProblem, userId, 'Initial creation.');

    revalidatePath('/admin/numericals');
    return { success: true, problem: newProblem };

  } catch (error: any) {
    return { success: false, errors: { form: [error.message] } };
  }
}

export async function updateNumerical(problemId: string, updatedData: NumericalProblem, userId: string) {
  try {
    // In a real app, you'd fetch the existing problem from the DB
    // const existingProblem = await db.findProblem(problemId);
    // For now, we just use the passed data as if it were the existing one.
    checkPermissions(userId, 'update', updatedData);
    
    const user = users.find(u => u.id === userId);
    if (updatedData.protected && !updatedData.protected && user?.role !== 'superadmin') {
        throw new Error('Only superadmins can mark a problem as protected.');
    }
    if (!updatedData.protected && updatedData.protected && user?.role !== 'superadmin') {
        throw new Error('Only superadmins can unprotect a problem.');
    }
    
    const updatedProblem = {
      ...updatedData,
      updatedAt: new Date().toISOString(),
    };

    const validation = NumericalProblemSchema.safeParse(updatedProblem);

    if (!validation.success) {
      console.error("Validation failed on update:", validation.error.flatten());
      return { success: false, errors: validation.error.flatten() };
    }
    
    // In a real app, you'd save `validation.data` to the database here.
    // createVersion(finalProblem, userId, 'Problem updated.');

    revalidatePath('/admin/numericals');
    revalidatePath(`/admin/numericals/${problemId}`);
    return { success: true, problem: validation.data as NumericalProblem };

  } catch (error: any) {
    return { success: false, errors: { form: [error.message] } };
  }
}

export async function deleteNumerical(problemId: string) {
    const userId = 'user-3'; // Placeholder user, in real app get from session
    
    try {
        // In real app, fetch problem to check permissions
        // const problem = await db.findProblem(problemId);
        // checkPermissions(userId, 'delete', problem);
        
        // This action now just confirms deletion is okay.
        // The actual state removal will happen on the client.

        revalidatePath('/admin/numericals');
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getProblemVersions(problemId: string): Promise<NumericalProblemVersion[]> {
    // This is a mock. In a real app, this would fetch from a database.
    await new Promise(resolve => setTimeout(resolve, 500));
    const versions = numericalProblemVersions
        .filter(v => v.numericalId === problemId)
        .sort((a, b) => b.versionNumber - a.versionNumber);
    return JSON.parse(JSON.stringify(versions));
}
