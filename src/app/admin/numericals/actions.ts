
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

export async function importNumerical(jsonContent: string, userId: string) {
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

        const nextProblemCode = (Math.max(0, ...numericalProblems.map(p => p.problemCode))) + 1;

        const newProblem: NumericalProblem = {
            ...validation.data,
            id: `num-${Date.now()}`,
            problemCode: nextProblemCode,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        numericalProblems.unshift(newProblem); // Add to the top of the list
        createVersion(newProblem, userId, 'Initial import from JSON.');

        revalidatePath('/admin/numericals');
        return { success: true, problem: newProblem };

    } catch (error: any) {
        console.error("Import error:", error.message);
        return { success: false, errors: { form: [error.message] } };
    }
}


export async function createNumerical(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  // This is a placeholder for a real user session
  const userId = 'user-3'; // Simulating superadmin
  
  try {
    checkPermissions(userId, 'create');
    
    const parsedData = JSON.parse(rawData.problemData as string);
    const validation = NumericalProblemSchema.safeParse(parsedData);
    
    if (!validation.success) {
      console.error("Validation failed:", validation.error.flatten());
      return { success: false, errors: validation.error.flatten() };
    }
    
    const user = users.find(u => u.id === userId);
    if (validation.data.protected && user?.role !== 'superadmin') {
        throw new Error('Only superadmins can create protected problems.');
    }

    const nextProblemCode = (Math.max(0, ...numericalProblems.map(p => p.problemCode))) + 1;
    
    const newProblem: NumericalProblem = {
        ...validation.data,
        id: `num-${Date.now()}`,
        problemCode: nextProblemCode,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };


    numericalProblems.push(newProblem);
    createVersion(newProblem, userId, 'Initial creation.');

    revalidatePath('/admin/numericals');
    return { success: true, problem: newProblem };

  } catch (error: any) {
    return { success: false, errors: { form: [error.message] } };
  }
}

export async function updateNumerical(problemId: string, formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const userId = 'user-3'; // Simulating superadmin for now
  
  try {
    const problemIndex = numericalProblems.findIndex(p => p.id === problemId);
    if (problemIndex === -1) throw new Error('Problem not found');
    const existingProblem = numericalProblems[problemIndex];

    checkPermissions(userId, 'update', existingProblem);
    
    const parsedData = JSON.parse(rawData.problemData as string);
    
    const user = users.find(u => u.id === userId);
    if (parsedData.protected && !existingProblem.protected && user?.role !== 'superadmin') {
        throw new Error('Only superadmins can mark a problem as protected.');
    }
     if (!parsedData.protected && existingProblem.protected && user?.role !== 'superadmin') {
        throw new Error('Only superadmins can unprotect a problem.');
    }
    
    const updatedProblemData = {
      ...existingProblem,
      ...parsedData,
      updatedAt: new Date().toISOString(),
    };

    const validation = NumericalProblemSchema.safeParse(updatedProblemData);

    if (!validation.success) {
      console.error("Validation failed on update:", validation.error.flatten());
      return { success: false, errors: validation.error.flatten() };
    }
    
    const finalProblem = validation.data as NumericalProblem;
    numericalProblems[problemIndex] = finalProblem;
    createVersion(finalProblem, userId, 'Problem updated.');


    revalidatePath('/admin/numericals');
    revalidatePath(`/admin/numericals/${problemId}`);
    return { success: true, problem: finalProblem };

  } catch (error: any) {
    return { success: false, errors: { form: [error.message] } };
  }
}

export async function deleteNumerical(problemId: string) {
    const userId = 'user-3'; // Placeholder user
    
    try {
        const index = numericalProblems.findIndex(p => p.id === problemId);
        if (index === -1) throw new Error('Problem not found');
        
        checkPermissions(userId, 'delete', numericalProblems[index]);

        numericalProblems.splice(index, 1);
        
        // Also remove versions
        const versionsIndices = numericalProblemVersions
            .map((v, i) => (v.numericalId === problemId ? i : -1))
            .filter(i => i !== -1)
            .reverse();
            
        for (const i of versionsIndices) {
            numericalProblemVersions.splice(i, 1);
        }

        revalidatePath('/admin/numericals');
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getProblemVersions(problemId: string): Promise<NumericalProblemVersion[]> {
    // In a real app, you'd add permission checks here
    const versions = numericalProblemVersions
        .filter(v => v.numericalId === problemId)
        .sort((a, b) => b.versionNumber - a.versionNumber); // Sort descending
    return JSON.parse(JSON.stringify(versions)); // Return a deep copy
}
