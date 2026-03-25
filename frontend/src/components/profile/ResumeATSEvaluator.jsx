import React, { useState } from 'react';
import { Loader, Send, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';

const ResumeATSEvaluator = ({ onEvaluate, isLoading = false }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [error, setError] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleEvaluate = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description');
      return;
    }

    try {
      setError('');
      const result = await onEvaluate(jobDescription);
      setEvaluation(result);
    } catch (err) {
      setError(err.message || 'Evaluation failed');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between mb-4 hover:bg-gray-50 p-2 rounded transition-colors"
      >
        <h2 className="text-xl font-semibold">ATS Job Match Evaluator</h2>
        <TrendingUp className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Job Description Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Paste Job Description
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to see how well your resume matches..."
              disabled={isLoading}
              className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50 resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              The more detailed the job description, the better the match analysis
            </p>
          </div>

          {/* Evaluate Button */}
          <button
            onClick={handleEvaluate}
            disabled={isLoading || !jobDescription.trim()}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Evaluate Match
          </button>

          {/* Evaluation Results */}
          {evaluation && (
            <div className="border-t pt-4 mt-4">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Evaluation Results
              </h3>

              {/* Keyword Match */}
              <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg p-4 mb-4 border border-orange-200">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-orange-900">Keyword Match</h4>
                  <span className="text-2xl font-bold text-orange-600">
                    {Math.round(evaluation.keywordMatch.score)}%
                  </span>
                </div>
                <div className="w-full bg-orange-200 rounded-full h-2">
                  <div
                    className="h-full rounded-full bg-orange-600 transition-all"
                    style={{ width: `${Math.min(evaluation.keywordMatch.score, 100)}%` }}
                  />
                </div>

                {/* Matched Keywords */}
                {evaluation.keywordMatch.matchedKeywords.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-orange-700 mb-2">
                      Matched Keywords ({evaluation.keywordMatch.matchedKeywords.length})
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {evaluation.keywordMatch.matchedKeywords.slice(0, 15).map((keyword, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-orange-200 text-orange-800 text-xs rounded-full"
                        >
                          {keyword}
                        </span>
                      ))}
                      {evaluation.keywordMatch.matchedKeywords.length > 15 && (
                        <span className="px-2 py-1 bg-orange-200 text-orange-800 text-xs rounded-full">
                          +{evaluation.keywordMatch.matchedKeywords.length - 15} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Recommendations */}
              {evaluation.recommendations.length > 0 && (
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <h4 className="font-medium text-blue-900 mb-2">Recommendations</h4>
                  <ul className="space-y-1">
                    {evaluation.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm text-blue-800 flex items-start gap-2">
                        <span className="font-bold text-blue-600 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Missing Keywords */}
              {evaluation.keywordMatch.keywords.length > 0 && (
                <div className="mt-4 bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-xs font-medium text-gray-700 mb-2">
                    Job Keywords ({evaluation.keywordMatch.keywords.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {evaluation.keywordMatch.keywords.slice(0, 20).map((keyword, idx) => (
                      <span
                        key={idx}
                        className={`px-2 py-1 text-xs rounded-full ${
                          evaluation.keywordMatch.matchedKeywords.includes(keyword)
                            ? 'bg-green-200 text-green-800'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResumeATSEvaluator;
