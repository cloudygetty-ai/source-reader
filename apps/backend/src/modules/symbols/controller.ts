import { Request, Response } from 'express';
import { prisma } from '../../core/storage';

export async function getSymbolsInFile(req: Request, res: Response) {
  try {
    const { fileId } = req.params;

    const symbols = await prisma.symbol.findMany({
      where: { fileId },
      orderBy: { startLine: 'asc' },
    });

    res.json(symbols);
  } catch (error: any) {
    console.error('Get symbols error:', error);
    res.status(500).json({ error: 'Failed to fetch symbols' });
  }
}

export async function getSymbolReferences(req: Request, res: Response) {
  try {
    const { symbolId } = req.params;

    const references = await prisma.symbolReference.findMany({
      where: {
        OR: [{ fromSymbolId: symbolId }, { toSymbolId: symbolId }],
      },
      include: {
        fromSymbol: {
          select: {
            id: true,
            name: true,
            type: true,
            fileId: true,
          },
        },
        toSymbol: {
          select: {
            id: true,
            name: true,
            type: true,
            fileId: true,
          },
        },
      },
    });

    res.json(references);
  } catch (error: any) {
    console.error('Get references error:', error);
    res.status(500).json({ error: 'Failed to fetch references' });
  }
}

export async function getCallGraph(req: Request, res: Response) {
  try {
    const { symbolId } = req.params;

    // Find all call references
    const callRefs = await prisma.symbolReference.findMany({
      where: {
        OR: [{ fromSymbolId: symbolId }, { toSymbolId: symbolId }],
        referenceType: 'call',
      },
      include: {
        fromSymbol: true,
        toSymbol: true,
      },
    });

    const calls = callRefs
      .filter((r) => r.fromSymbolId === symbolId)
      .map((r) => ({
        targetSymbolId: r.toSymbolId,
        targetName: r.toSymbol.name,
        targetFile: r.toSymbol.fileId,
        line: r.line,
      }));

    const calledBy = callRefs
      .filter((r) => r.toSymbolId === symbolId)
      .map((r) => ({
        targetSymbolId: r.fromSymbolId,
        targetName: r.fromSymbol.name,
        targetFile: r.fromSymbol.fileId,
        line: r.line,
      }));

    res.json({ calls, calledBy });
  } catch (error: any) {
    console.error('Get call graph error:', error);
    res.status(500).json({ error: 'Failed to fetch call graph' });
  }
}

export async function findSymbolByName(req: Request, res: Response) {
  try {
    const { repositoryId } = req.params;
    const { name } = req.query;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'name query param required' });
    }

    const symbols = await prisma.symbol.findMany({
      where: {
        name: {
          contains: name,
          mode: 'insensitive',
        },
        file: {
          repositoryId,
        },
      },
      include: {
        file: {
          select: {
            path: true,
            language: true,
          },
        },
      },
      take: 50,
    });

    res.json(symbols);
  } catch (error: any) {
    console.error('Find symbol error:', error);
    res.status(500).json({ error: 'Failed to find symbols' });
  }
}

export async function getInheritanceChain(req: Request, res: Response) {
  try {
    const { symbolId } = req.params;

    const inheritanceRefs = await prisma.symbolReference.findMany({
      where: {
        OR: [{ fromSymbolId: symbolId }, { toSymbolId: symbolId }],
        OR: [
          { referenceType: 'inheritance' },
          { referenceType: 'implementation' },
        ],
      },
      include: {
        fromSymbol: true,
        toSymbol: true,
      },
    });

    const extendsSymbols = inheritanceRefs
      .filter(
        (r) =>
          r.fromSymbolId === symbolId && r.referenceType === 'inheritance'
      )
      .map((r) => r.toSymbol);

    const implementsSymbols = inheritanceRefs
      .filter(
        (r) =>
          r.fromSymbolId === symbolId && r.referenceType === 'implementation'
      )
      .map((r) => r.toSymbol);

    const extendedBy = inheritanceRefs
      .filter(
        (r) => r.toSymbolId === symbolId && r.referenceType === 'inheritance'
      )
      .map((r) => r.fromSymbol);

    const implementedBy = inheritanceRefs
      .filter(
        (r) => r.toSymbolId === symbolId && r.referenceType === 'implementation'
      )
      .map((r) => r.fromSymbol);

    res.json({
      extends: extendsSymbols,
      implements: implementsSymbols,
      extendedBy,
      implementedBy,
    });
  } catch (error: any) {
    console.error('Get inheritance error:', error);
    res.status(500).json({ error: 'Failed to fetch inheritance chain' });
  }
}
