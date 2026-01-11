import { Book, FileText, Search, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import client from '../api/client';

export default function KnowledgeBase() {
    const [resources, setResources] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSymptom, setSelectedSymptom] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
    const [allSymptoms, setAllSymptoms] = useState<string[]>([]);
    const [allCategories, setAllCategories] = useState<string[]>([]);
    const [rawArticles, setRawArticles] = useState<any[]>([]);

    useEffect(() => {
        const fetchKnowledge = async () => {
            try {
                const res = await client.get('/api/knowledge');
                const articles = res.data;
                setRawArticles(articles);

                // Extract unique symptoms for filter
                const symptomsSet = new Set<string>();
                const categoriesSet = new Set<string>();
                articles.forEach((a: any) => {
                    if (a.symptoms) {
                        a.symptoms.split(',').forEach((s: string) => symptomsSet.add(s.trim()));
                    }
                    if (a.category) {
                        categoriesSet.add(a.category);
                    }
                });
                setAllSymptoms(Array.from(symptomsSet).sort());
                setAllCategories(Array.from(categoriesSet).sort());
                setLoading(false);
            } catch (e) {
                console.error(e);
                setLoading(false);
            }
        };
        fetchKnowledge();
    }, []);

    // Filter Logic
    const filteredArticles = rawArticles.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.symptoms && item.symptoms.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesSymptom = selectedSymptom
            ? item.symptoms && item.symptoms.toLowerCase().includes(selectedSymptom.toLowerCase())
            : true;
        const matchesCategory = selectedCategory
            ? item.category === selectedCategory
            : true;
        const matchesSeverity = selectedSeverity
            ? item.severity === selectedSeverity
            : true;
        return matchesSearch && matchesSymptom && matchesCategory && matchesSeverity;
    });

    // Group by category
    const grouped = filteredArticles.reduce((acc: any, item: any) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
    }, {});

    const sections = Object.keys(grouped).map(cat => ({
        category: cat,
        articles: grouped[cat]
    }));

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedSymptom(null);
        setSelectedCategory(null);
        setSelectedSeverity(null);
    };

    const hasActiveFilters = searchTerm || selectedSymptom || selectedCategory || selectedSeverity;

    return (
        <div className="flex flex-col h-full space-y-6">
            {/* Header */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Medical Knowledge Base</h2>
                        <p className="text-gray-500 mt-1">Access standardized treatment protocols and guidelines.</p>
                    </div>
                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Clear all filters
                        </button>
                    )}
                </div>

                {/* Advanced Filter Bar */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search diseases, symptoms..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                        />
                    </div>

                    {/* Category Filter */}
                    <select
                        value={selectedCategory || ''}
                        onChange={(e) => setSelectedCategory(e.target.value || null)}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow cursor-pointer"
                    >
                        <option value="">All Categories</option>
                        {allCategories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>

                    {/* Symptom Filter */}
                    <select
                        value={selectedSymptom || ''}
                        onChange={(e) => setSelectedSymptom(e.target.value || null)}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow cursor-pointer"
                    >
                        <option value="">All Symptoms</option>
                        {allSymptoms.map(sym => (
                            <option key={sym} value={sym}>{sym}</option>
                        ))}
                    </select>

                    {/* Severity Filter */}
                    <select
                        value={selectedSeverity || ''}
                        onChange={(e) => setSelectedSeverity(e.target.value || null)}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow cursor-pointer"
                    >
                        <option value="">All Severity Levels</option>
                        <option value="HIGH">High Risk</option>
                        <option value="MEDIUM">Medium Risk</option>
                        <option value="LOW">Low Risk</option>
                    </select>
                </div>

                {/* Active Filters Display */}
                {hasActiveFilters && (
                    <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                        <span className="text-xs text-gray-600 font-medium">Active Filters:</span>
                        {searchTerm && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                                Search: {searchTerm}
                                <button onClick={() => setSearchTerm('')} className="hover:text-blue-900">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </span>
                        )}
                        {selectedCategory && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 text-xs rounded-full">
                                Category: {selectedCategory}
                                <button onClick={() => setSelectedCategory(null)} className="hover:text-purple-900">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </span>
                        )}
                        {selectedSymptom && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 text-xs rounded-full">
                                Symptom: {selectedSymptom}
                                <button onClick={() => setSelectedSymptom(null)} className="hover:text-green-900">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </span>
                        )}
                        {selectedSeverity && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-orange-50 text-orange-700 text-xs rounded-full">
                                Severity: {selectedSeverity}
                                <button onClick={() => setSelectedSeverity(null)} className="hover:text-orange-900">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Results Summary */}
            {!loading && (
                <div className="px-1">
                    <p className="text-sm text-gray-600">
                        Showing <span className="font-semibold text-gray-900">{filteredArticles.length}</span> article{filteredArticles.length !== 1 ? 's' : ''} 
                        {hasActiveFilters ? ' matching your filters' : ''}
                    </p>
                </div>
            )}

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto pb-8 space-y-6">
                {loading ? (
                    <div className="flex items-center justify-center h-40 text-gray-500">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
                        Loading knowledge base...
                    </div>
                ) : sections.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
                        <Book className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-500 font-medium mb-1">No articles found matching your criteria.</p>
                        <p className="text-sm text-gray-400 mb-4">Try adjusting your filters or search terms.</p>
                        <button
                            onClick={clearFilters}
                            className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                            Clear all filters
                        </button>
                    </div>
                ) : sections.map((section, idx) => (
                    <div key={idx} className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="flex items-center gap-2 text-lg font-bold text-gray-800 px-1">
                                <span className="p-1.5 bg-blue-100/50 rounded-md text-blue-600">
                                    <Book className="w-4 h-4" />
                                </span>
                                {section.category}
                            </h3>
                            <span className="text-sm text-gray-500">
                                {section.articles.length} article{section.articles.length !== 1 ? 's' : ''}
                            </span>
                        </div>

                        <div className="grid gap-3">
                            {section.articles.map((article: any, i: number) => (
                                <KnowledgeArticleRow key={i} article={article} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function KnowledgeArticleRow({ article }: { article: any }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <div
            className={`bg-white border transition-all duration-200 rounded-xl overflow-hidden ${
                expanded ? 'border-blue-200 ring-4 ring-blue-50/50 shadow-md' : 'border-gray-200 hover:border-blue-300 hover:shadow-sm'
            }`}
        >
            <div
                onClick={() => setExpanded(!expanded)}
                className="flex items-center justify-between p-5 cursor-pointer select-none"
            >
                <div className="flex items-center gap-5 overflow-hidden flex-1">
                    <div className={`p-3 rounded-xl transition-colors shrink-0 ${
                        expanded ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'
                    }`}>
                        <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-gray-900 text-base mb-1">{article.title}</h4>
                        <p className="text-sm text-gray-500 line-clamp-1">{article.content}</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 pl-4">
                    {article.severity && (
                        <span className={`px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full whitespace-nowrap ${
                            article.severity === 'HIGH' ? 'bg-red-50 text-red-700 border border-red-100' :
                            article.severity === 'MEDIUM' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                            'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                            {article.severity}
                        </span>
                    )}
                    <span className={`transform transition-transform duration-300 text-gray-400 ${
                        expanded ? 'rotate-180 text-blue-600' : ''
                    }`}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </span>
                </div>
            </div>

            {/* Expanded Content */}
            <div className={`transition-all duration-300 ease-in-out ${
                expanded ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
            }`}>
                <div className="p-6 pt-0 border-t border-gray-100 bg-gray-50/30">
                    <div className="space-y-4">
                        {/* Full Description */}
                        {article.content && (
                            <div className="bg-white p-4 rounded-xl border border-gray-200">
                                <div className="flex items-center gap-2 mb-2 text-gray-700">
                                    <div className="w-1.5 h-1.5 rounded-full bg-gray-500"></div>
                                    <span className="text-xs font-bold uppercase tracking-wide">Description</span>
                                </div>
                                <p className="text-sm text-gray-700 leading-relaxed">{article.content}</p>
                            </div>
                        )}

                        {/* Symptoms & Treatment Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {article.symptoms && (
                                <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm">
                                    <div className="flex items-center gap-2 mb-3 text-red-700">
                                        <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                                        <span className="text-xs font-bold uppercase tracking-wide">Common Symptoms</span>
                                    </div>
                                    <div className="space-y-1.5">
                                        {article.symptoms.split(',').map((symptom: string, idx: number) => (
                                            <div key={idx} className="flex items-start gap-2">
                                                <span className="text-red-500 mt-1">•</span>
                                                <span className="text-sm text-gray-700 leading-relaxed">{symptom.trim()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {article.treatment && (
                                <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                                    <div className="flex items-center gap-2 mb-3 text-emerald-700">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                        <span className="text-xs font-bold uppercase tracking-wide">Recommended Treatment</span>
                                    </div>
                                    <p className="text-sm text-gray-700 leading-relaxed">{article.treatment}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
