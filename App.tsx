import React, { useState } from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { ResultsDisplay } from './components/ResultsDisplay';
import { searchJobs } from './services/geminiService';
import { SearchParams, SearchResult, AppStatus } from './types';
import { AlertTriangle, BookOpen } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSearch = async (params: SearchParams) => {
    setStatus(AppStatus.LOADING);
    setErrorMsg(null);
    setResult(null);

    try {
      const data = await searchJobs(params);
      setResult(data);
      setStatus(AppStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setErrorMsg(error instanceof Error ? error.message : "Ocurrió un error desconocido.");
      setStatus(AppStatus.ERROR);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div className="mb-8 text-center md:text-left">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Encuentra tu próximo desafío educativo
          </h2>
          <p className="mt-2 text-lg text-slate-600">
            Buscamos en toda la web las mejores oportunidades para Directores, Coordinadores y líderes escolares en Chile.
          </p>
        </div>

        <SearchForm onSearch={handleSearch} isLoading={status === AppStatus.LOADING} />

        {status === AppStatus.ERROR && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-red-700 mb-8 animate-fade-in">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Error en la búsqueda</p>
              <p className="text-sm mt-1">{errorMsg}</p>
            </div>
          </div>
        )}

        {status === AppStatus.SUCCESS && result && (
          <ResultsDisplay data={result} />
        )}

        {status === AppStatus.IDLE && (
          <div className="text-center py-12 md:py-20 opacity-60">
            <div className="bg-slate-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-medium text-slate-700">Listo para buscar</h3>
            <p className="text-slate-500 max-w-md mx-auto mt-2">
              Utiliza el formulario de arriba para iniciar una búsqueda inteligente de avisos laborales en los últimos 30 días.
            </p>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} EduJobs Chile. Potenciado por Google Gemini API.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;