
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { NumericalProblemSchema } from '@/lib/validators';
import { numericalProblems, numericalProblemVersions } from '@/lib/numericals-data';
import type { NumericalProblem, NumericalProblemVersion } from '@/lib/types';
import { users } from '@/lib/data'; // Assuming users are here to check roles

// This is a simplified permission check. A real app would use a more robust system.
const checkPermissions = (userId: string, problem?: NumericalProblem) => {
    const user = users.find(u => u.id === userId);
    if (!user) throw new Error('User not found.');

    if (user.role === 'superadmin') return true;
    if (user.role === 'admin' && (!problem || !problem.protected)) return true;
    
    // Allow instructors to edit their own non-protected problems
    if (user.role === 'instructor' && problem?.ownerId === userId && !problem.protected) return true;
    
    // Allow create for admin/instructor
    if (!problem && (user.role === 'admin' || user.role === 'instructor')) {
      return true;
    }

    throw new Error('You do not have permission to perform this action.');
};


const createVersion = (problem: NumericalProblem, editorId: string, summary: string) => {
    const newVersion = {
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


export async function createNumerical(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  // This is a placeholder for a real user session
  const userId = 'user-2'; 
  
  try {
    checkPermissions(userId);
    
    const parsedData = JSON.parse(rawData.problemData as string);

    // Create a temporary ID for validation if it doesn't exist
    const problemToValidate = {
      ...parsedData,
      id: parsedData.id || `temp-${Date.now()}`
    };
    
    const validation = NumericalProblemSchema.safeParse(problemToValidate);
    
    if (!validation.success) {
      console.error("Validation failed:", validation.error.flatten());
      return { success: false, errors: validation.error.flatten() };
    }
    
    // Ensure non-superadmins cannot set 'protected'
    if (validation.data.protected) {
        const user = users.find(u => u.id === userId);
        if (user?.role !== 'superadmin') {
            throw new Error('Only superadmins can create protected problems.');
        }
    }
    
    const newProblem: NumericalProblem = {
        ...validation.data,
        id: `num-${Date.now()}`,
        ownerId: userId,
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
  const userId = 'user-2'; // Placeholder user
  
  try {
    const existingProblem = numericalProblems.find(p => p.id === problemId);
    if (!existingProblem) throw new Error('Problem not found');

    checkPermissions(userId, existingProblem);
    
    const parsedData = JSON.parse(rawData.problemData as string);
    
    // Ensure non-superadmins cannot set 'protected'
    if (parsedData.protected && !existingProblem.protected) {
         const user = users.find(u => u.id === userId);
        if (user?.role !== 'superadmin') {
            throw new Error('Only superadmins can set problems to protected.');
        }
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
    
    const index = numericalProblems.findIndex(p => p.id === problemId);
    numericalProblems[index] = validation.data as NumericalProblem;
    createVersion(validation.data as NumericalProblem, userId, 'Problem updated.');


    revalidatePath('/admin/numericals');
    revalidatePath(`/admin/numericals/${problemId}`);
    return { success: true, problem: validation.data };

  } catch (error: any) {
      return { success: false, errors: { form: [error.message] } };
  }
}

export async function deleteNumerical(problemId: string) {
    const userId = 'user-2'; // Placeholder user
    
    try {
        const index = numericalProblems.findIndex(p => p.id === problemId);

        if (index === -1) throw new Error('Problem not found');
        
        checkPermissions(userId, numericalProblems[index]);

        numericalProblems.splice(index, 1);
        
        // Also remove versions
        const versionsIndex = numericalProblemVersions.findIndex(v => v.numericalId === problemId);
        if(versionsIndex !== -1) {
            numericalProblemVersions.splice(versionsIndex, 1);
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
