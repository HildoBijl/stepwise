import React from 'react'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { ApolloProvider } from '@apollo/client/react'
import { HelmetProvider } from 'react-helmet-async'

import { useUser, ActiveGroupProvider, SkillLevelProvider } from 'api'
import { LanguageProvider, useLanguageSetting } from 'i18n'
import theme from 'ui/theme'

import { AppMathNotation } from './MathNotation'
import { PrivacyPolicyWrapper } from './PrivacyPolicyApproval'
import { Routing } from './Routing'

function UserLanguageSynchronizer() {
	const user = useUser()
	useLanguageSetting(user?.language)
	return null
}

export function App({ apolloClient }) {
	return (
		<ApolloProvider client={apolloClient}>
			<HelmetProvider>
				<LanguageProvider>
					<AppMathNotation>
						<ThemeProvider theme={theme}>
							<CssBaseline />
							<UserLanguageSynchronizer />
							<div id="app">
								<div id="appInner">
									<PrivacyPolicyWrapper>
										<ActiveGroupProvider>
											<SkillLevelProvider>
												<Routing />
											</SkillLevelProvider>
										</ActiveGroupProvider>
									</PrivacyPolicyWrapper>
								</div>
							</div>
						</ThemeProvider>
					</AppMathNotation>
				</LanguageProvider>
			</HelmetProvider>
		</ApolloProvider>
	)
}
